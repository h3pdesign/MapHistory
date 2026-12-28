import AppIntents
import SwiftUI
import WidgetKit

/// The widgets of the iPhone and iPad app: the events of the day, and a random one with a button for the next.
@main
struct MapHistoryWidgets: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        SurpriseWidget()
    }
}

// Widgets cannot see the language chosen in the app, so they follow the device.
let isGerman = Locale.preferredLanguages.first?.hasPrefix("de") == true
func tr(_ english: String, _ german: String) -> String { isGerman ? german : english }

extension Color {
    /// The terracotta of the website, which is lighter in the dark.
    static let brand = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark ? UIColor(red: 0.949, green: 0.635, blue: 0.518, alpha: 1) : UIColor(red: 0.627, green: 0.227, blue: 0.11, alpha: 1)
    })
}

struct Event: Hashable, Identifiable {
    let year: Int
    let title, place, topic, text: String
    let isJulian: Bool
    /// Opens the event on the globe, or a ruler in the family trees. MapScreen receives it.
    let link: URL?
    var id: String { "\(year) \(title)" }

    var date: String {
        String(abs(year)) + (year < 0 ? tr(" BCE", " v. Chr.") : year < 1000 ? tr(" CE", " n. Chr.") : "")
    }
    /// Until the Gregorian reform the days are those of the calendar in use then.
    var dateWithCalendar: String { date + (isJulian ? tr(" · Julian calendar", " · julianisch") : "") }

    // The same colours as on the website, lighter in the dark.
    var tone: Color {
        let (red, green, blue): (Double, Double, Double) = switch topic {
        case "b": (0xBB, 0x38, 0x26)
        case "w": (0x1F, 0x3A, 0x73)
        case "s": (0x0A, 0x78, 0x86)
        case "p": (0x6F, 0x4A, 0xAA)
        case "n": (0x18, 0x79, 0x5C)
        case "i": (0x11, 0x66, 0xAF)
        case "d": (0xBA, 0x50, 0x74)
        case "l": (0x99, 0x4C, 0x17)
        case "t": (0x8E, 0x2A, 0x7E)
        default: (0x99, 0x72, 0x16)
        }
        return Color(uiColor: UIColor { traits in
            let lift = traits.userInterfaceStyle == .dark ? 0.45 : 0
            func part(_ value: Double) -> CGFloat { value / 255 * (1 - lift) + lift }
            return UIColor(red: part(red), green: part(green), blue: part(blue), alpha: 1)
        })
    }
}

/// today.json from scripts/today.py: "month-day" -> [[row, English text, German text], ...], the weightiest event first.
/// A row is [year, title en, title de, place en, place de, topic, 1 for the Julian calendar, person of the family trees].
enum Archive {
    static func events(on date: Date) -> [Event] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .current
        let day = calendar.dateComponents([.month, .day], from: date)
        return events(in: load()["\(day.month ?? 1)-\(day.day ?? 1)"])
    }

    /// The great event of one day of the year, in an order without pattern.
    static func surprise(_ number: Int) -> Event? {
        let days = load()
        guard !days.isEmpty else { return nil }
        // 151 and 366 share no divisor, so every day comes once before the first returns.
        return events(in: days[days.keys.sorted()[abs(number) % days.count * 151 % days.count]]).first
    }

    private static func load() -> [String: Any] {
        guard let file = Bundle.main.url(forResource: "today", withExtension: "json"), let data = try? Data(contentsOf: file) else { return [:] }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
    }

    private static func events(in day: Any?) -> [Event] {
        (day as? [[Any]] ?? []).compactMap { entry in
            guard entry.count == 3, let row = entry[0] as? [Any], row.count >= 6, let year = row[0] as? Int, let english = row[1] as? String,
                  let german = row[2] as? String, let place = row[isGerman ? 4 : 3] as? String, let topic = row[5] as? String,
                  let text = entry[isGerman ? 2 : 1] as? String else { return nil }
            let person = row.count > 7 ? row[7] as? String : nil
            return Event(year: year, title: isGerman ? german : english, place: place, topic: topic, text: text,
                         isJulian: row.count > 6 && row[6] as? Int == 1,
                         link: address(person.map { "genealogy?person=\($0)" } ?? "history?event=\(escaped("\(year) \(english)"))"))
        }
    }

    private static func address(_ view: String) -> URL? { URL(string: "maphistory://app/index.html#" + view) }
    private static func escaped(_ text: String) -> String {
        let plain = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_.~")
        return text.addingPercentEncoding(withAllowedCharacters: plain) ?? ""
    }
}

// MARK: - On this day

struct DayEntry: TimelineEntry {
    let date: Date
    let events: [Event]
}

struct DayProvider: TimelineProvider {
    func placeholder(in context: Context) -> DayEntry { DayEntry(date: .now, events: Archive.events(on: .now)) }
    func getSnapshot(in context: Context, completion: @escaping (DayEntry) -> Void) { completion(placeholder(in: context)) }

    /// Today and the next three days, each from midnight on.
    func getTimeline(in context: Context, completion: @escaping (Timeline<DayEntry>) -> Void) {
        let start = Calendar.current.startOfDay(for: .now)
        let days = (0..<4).compactMap { Calendar.current.date(byAdding: .day, value: $0, to: start) }
        completion(Timeline(entries: days.map { DayEntry(date: $0, events: Archive.events(on: $0)) }, policy: .atEnd))
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Today", provider: DayProvider()) { TodayView(entry: $0).containerBackground(.background, for: .widget) }
            .configurationDisplayName(tr("On this day", "An diesem Tag"))
            .description(tr("What happened on today’s date. A tap opens the place on the globe.", "Was am heutigen Datum geschah. Ein Tipp öffnet den Ort auf dem Globus."))
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline])
    }
}

struct TodayView: View {
    @Environment(\.widgetFamily) private var family
    let entry: DayEntry

    private var day: String { entry.date.formatted(.dateTime.day().month(.wide).locale(Locale(identifier: isGerman ? "de" : "en_GB"))) }

    var body: some View {
        if let first = entry.events.first {
            switch family {
            case .accessoryInline:
                Text("\(first.date): \(first.title)").widgetURL(first.link)
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Text(first.dateWithCalendar).font(.caption2.weight(.semibold)).widgetAccentable()
                    Text(first.title).font(.headline).lineLimit(2).minimumScaleFactor(0.8)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .widgetURL(first.link)
            case .systemSmall:
                VStack(alignment: .leading, spacing: 4) {
                    Text(day).font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                    Spacer(minLength: 0)
                    EventText(event: first, titleLines: 4, textLines: 0)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                .widgetURL(first.link)
            default:
                let isLarge = family == .systemLarge
                VStack(alignment: .leading, spacing: isLarge ? 10 : 6) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(tr("On this day", "An diesem Tag")).font(.system(isLarge ? .title3 : .subheadline, design: .serif).weight(.semibold))
                        Spacer()
                        Text(day).font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                    }
                    ForEach(entry.events.prefix(isLarge ? 4 : 2)) { event in
                        LinkedEvent(event: event) { EventText(event: event, titleLines: 1, textLines: isLarge ? 2 : 0) }
                    }
                    Spacer(minLength: 0)
                }
                .widgetURL(first.link)
            }
        } else {
            Text("Orbiseum")
        }
    }
}

/// An event with an address of its own inside a larger widget.
struct LinkedEvent<Content: View>: View {
    let event: Event
    @ViewBuilder let content: Content
    var body: some View {
        if let link = event.link { Link(destination: link) { content } } else { content }
    }
}

struct EventText: View {
    let event: Event
    let titleLines, textLines: Int

    var body: some View {
        HStack(spacing: 8) {
            RoundedRectangle(cornerRadius: 1.5).fill(event.tone).frame(width: 3).widgetAccentable()
            VStack(alignment: .leading, spacing: 1) {
                // The small size has room for the short form only.
                ViewThatFits(in: .horizontal) {
                    Text(event.dateWithCalendar)
                    Text(event.date + (event.isJulian ? tr(" · Julian", " · jul.") : ""))
                }
                .font(.caption2.weight(.semibold)).foregroundStyle(event.tone).lineLimit(1)
                Text(event.title).font(.subheadline.weight(.semibold)).lineLimit(titleLines).minimumScaleFactor(0.85)
                if textLines > 0 {
                    Text(event.text).font(.caption).foregroundStyle(.secondary).lineLimit(textLines)
                } else {
                    Text(event.place).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                }
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Random discovery

/// The button of the random discovery. The system draws the widget again afterwards.
struct NextSurprise: AppIntent {
    static let title: LocalizedStringResource = "Something else"
    static let isDiscoverable = false

    func perform() async throws -> some IntentResult {
        SurpriseProvider.step += 1
        return .result()
    }
}

struct SurpriseEntry: TimelineEntry {
    let date: Date
    let event: Event?
}

struct SurpriseProvider: TimelineProvider {
    /// How often the button was pressed, kept in the widget's own settings.
    static var step: Int {
        get { UserDefaults.standard.integer(forKey: "surprise") }
        set { UserDefaults.standard.set(newValue, forKey: "surprise") }
    }

    /// A new one each day, and with every press.
    private func entry(on date: Date) -> SurpriseEntry {
        // Counted from midnight to midnight, or the gallery shows another event than the widget itself.
        let calendar = Calendar.current
        let day = calendar.dateComponents([.day], from: calendar.startOfDay(for: Date(timeIntervalSinceReferenceDate: 0)), to: calendar.startOfDay(for: date)).day ?? 0
        return SurpriseEntry(date: date, event: Archive.surprise(day + Self.step))
    }

    func placeholder(in context: Context) -> SurpriseEntry { entry(on: .now) }
    func getSnapshot(in context: Context, completion: @escaping (SurpriseEntry) -> Void) { completion(entry(on: .now)) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<SurpriseEntry>) -> Void) {
        let start = Calendar.current.startOfDay(for: .now)
        let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: start) ?? start.addingTimeInterval(86400)
        completion(Timeline(entries: [entry(on: start)], policy: .after(tomorrow)))
    }
}

struct SurpriseWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Surprise", provider: SurpriseProvider()) { SurpriseView(entry: $0).containerBackground(.background, for: .widget) }
            .configurationDisplayName(tr("Random discovery", "Zufällige Entdeckung"))
            .description(tr("A great event of history, and another at the press of a button.", "Ein großes Ereignis der Geschichte und auf Knopfdruck ein anderes."))
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct SurpriseView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SurpriseEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(tr("Discover", "Entdecken")).font(.system(.subheadline, design: .serif).weight(.semibold))
                Spacer()
                Button(intent: NextSurprise()) { Image(systemName: "shuffle").font(.footnote.weight(.semibold)) }
                    .buttonStyle(.bordered)
                    .buttonBorderShape(.circle)
                    .tint(.brand)
                    .accessibilityLabel(tr("Something else", "Etwas anderes"))
            }
            Spacer(minLength: 0)
            if let event = entry.event { EventText(event: event, titleLines: family == .systemSmall ? 3 : 1, textLines: family == .systemSmall ? 0 : 3) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .widgetURL(entry.event?.link)
    }
}
