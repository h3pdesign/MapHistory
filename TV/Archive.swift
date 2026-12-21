import Foundation
import SQLite3

struct Position: Equatable {
    let x,y: Double
}

struct Entry: Identifiable {
    let id: String
    let position: Position
    let date, title, place, note, source: String
}

struct Voyage: Identifiable {
    let id, date, title, people: String
}

struct Archive {
    private static func query(_ name: String, _ sql: String, _ argument: String, read: (OpaquePointer) -> Void) throws {
        guard let url = Bundle.main.url(forResource: name, withExtension: "sqlite") else { throw CocoaError(.fileNoSuchFile) }
        var database: OpaquePointer?
        defer { sqlite3_close(database) }
        guard sqlite3_open_v2(url.path, &database, SQLITE_OPEN_READONLY, nil) == SQLITE_OK else { throw CocoaError(.fileReadUnknown) }
        var statement: OpaquePointer?
        guard sqlite3_prepare_v2(database, sql, -1, &statement, nil) == SQLITE_OK, let statement else { throw CocoaError(.fileReadCorruptFile) }
        defer { sqlite3_finalize(statement) }
        sqlite3_bind_text(statement, 1, argument, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self))
        while true {
            switch sqlite3_step(statement) {
            case SQLITE_ROW: read(statement)
            case SQLITE_DONE: return
            default: throw CocoaError(.fileReadCorruptFile)
            }
        }
    }

    private static func text(_ statement: OpaquePointer, _ column: Int32) -> String {
        guard let value = sqlite3_column_text(statement, column) else { return "" }
        return String(cString: value)
    }

    static func voyages(de: Bool) throws -> [Voyage] {
        var items: [Voyage] = []
        try query("expeditions","SELECT id, dates, title_en, title_de, people FROM expeditions WHERE start_year >= ? ORDER BY start_year,rowid","-10000") { s in
            items.append(Voyage(id:text(s,0),date:text(s,1),title:text(s,de ? 3 : 2),people:text(s,4)))
        }
        return items
    }

    static func load(area: String, voyage: String?, de: Bool) throws -> ([Entry],[[Position]]) {
        var items: [Entry] = []
        var paths: [[Position]] = []
        let localized: Int32 = de ? 1 : 0
        if let voyage {
            try query("expeditions","SELECT sequence,longitude,latitude,date_label,name_en,name_de,description_en,description_de,source FROM stops WHERE expedition_id=? ORDER BY sequence",voyage) { s in
                items.append(Entry(id:text(s,0),position:Position(x:sqlite3_column_double(s,1),y:sqlite3_column_double(s,2)),date:text(s,3),title:text(s,4+localized),place:"",note:text(s,6+localized),source:text(s,8)))
            }
            struct Geometry: Decodable { let coordinates: [[[Double]]] }
            try query("expeditions","SELECT geometry_geojson FROM expeditions WHERE id=?",voyage) { s in
                if let geometry = try? JSONDecoder().decode(Geometry.self,from:Data(text(s,0).utf8)) {
                    paths=geometry.coordinates.map { $0.compactMap { $0.count<2 ? nil : Position(x:$0[0],y:$0[1]) } }
                }
            }
        } else {
            try query("events","SELECT id,longitude,latitude,year,approximate,title_en,title_de,place_en,place_de,description_en,description_de,source_url FROM events WHERE instr(groups_text,?)>0 ORDER BY year,id",area) { s in
                let year=Int(sqlite3_column_int(s,3))
                let prefix=sqlite3_column_int(s,4)==1 ? (de ? "ca. " : "c. ") : ""
                let date=prefix+String(abs(year))+(year<0 ? (de ? " v. Chr." : " BCE") : (de ? " n. Chr." : " CE"))
                items.append(Entry(id:text(s,0),position:Position(x:sqlite3_column_double(s,1),y:sqlite3_column_double(s,2)),date:date,title:text(s,5+localized),place:text(s,7+localized),note:text(s,9+localized),source:text(s,11)))
            }
        }
        return (items,paths)
    }
}
