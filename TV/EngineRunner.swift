import Foundation
import JavaScriptCore

/// Runs one engine of src/tv/engines.js on a queue of its own. Its program is small and apart from the maps, so an engine starts at once and nothing holds it up.
final class EngineRunner: @unchecked Sendable {
    private static let source=CollectionFiles.text("engines.js") ?? ""
    private let queue=DispatchQueue(label:"Engine",qos:.userInitiated)
    // Only for the queue.
    private var js:JSContext?
    private var code:JSValue?

    private func call(_ name:String,_ order:String)->Data? {
        if code==nil {
            js=JSContext()
            js?.exceptionHandler={ _,error in NSLog("Engines: %@ %@",error?.toString() ?? "",error?.objectForKeyedSubscript("stack")?.toString() ?? "") }
            // The machines arrive as promises, which are kept when this returns.
            js?.evaluateScript(Self.source)
            code=js?.evaluateScript("engines")
        }
        let said=code?.invokeMethod(name,withArguments:[order])
        return said?.isString==true ? said?.toString().data(using:.utf8):nil
    }
    private func ask<T:Decodable & Sendable>(_ name:String,_ order:String) async->T? {
        await withCheckedContinuation { done in
            queue.async { [self] in
                let made:T?=autoreleasepool {
                    do {return try call(name,order).map { try JSONDecoder().decode(T.self,from:$0) }}
                    catch {NSLog("Engines: %@",String(describing:error));return nil}
                }
                done.resume(returning:made)
            }
        }
    }
    /// Opens an engine and gives its drawing.
    func open(_ id:String,german:Bool,cover:Bool) async->[EngineDrawing.Row]? {await ask("engine","{\"id\":\"\(id)\",\"german\":\(german),\"cover\":\(cover)}")}
    func frame(_ order:String) async->EngineFrame? {await ask("engineFrame",order)}
    /// Only what moves, for a picture without numbers and gauges.
    func moves(_ order:String) async->EngineMoves? {await ask("engineFrame",order)}
}
