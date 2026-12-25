import SwiftUI
import StoreKit

/// The purchases of all apps: Pro, bought once, a free trial of 7 days and an optional tip.
/// The trial is a free purchase, so the App Store remembers it across devices and new installations.
@Observable @MainActor
final class ProStore {
    static let shared=ProStore()
    static let proID="de.h3pdesign.MapHistory.pro"
    static let trialID="de.h3pdesign.MapHistory.trial7"
    static let supportID="de.h3pdesign.MapHistory.support"
    static let trialDays=7
    static let privacy=URL(string:"https://h3pdesign.github.io/MapHistory/privacy.html")!
    static let terms=URL(string:"https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")!

    private(set) var pro:Product?
    private(set) var trial:Product?
    private(set) var support:Product?
    private(set) var isUnlocked=false
    /// When the trial ends or ended, nil if it was never started.
    private(set) var trialEnd:Date?
    /// Stored, so views notice when the trial runs out while the app is open.
    private(set) var isTrialActive=false
    private(set) var isLoading=false
    private(set) var purchasing:String?
    /// The latest news from the store, in English and German.
    var message:[String]?

    private var updates:Task<Void,Never>?
    private var expiry:Task<Void,Never>?

    /// Whether 3D battles, cities in 3D and the tools can be used.
    var hasPro:Bool {
        #if DEBUG
        // Checks of the 3D scenes start with -pro YES. Release builds do not contain this.
        if UserDefaults.standard.bool(forKey:"pro") {return true}
        #endif
        return isUnlocked || isTrialActive
    }
    var canStartTrial:Bool {!isUnlocked && trialEnd==nil && trial != nil}

    /// Reads past purchases and listens for new ones. Called once at launch.
    func start() {
        guard updates==nil else {return}
        updates=Task { [weak self] in
            for await result in StoreKit.Transaction.updates {await self?.handle(result)}
        }
        Task {
            await refresh()
            await loadProducts()
            for await result in StoreKit.Transaction.unfinished {await handle(result)}
        }
    }

    func loadProducts() async {
        guard !isLoading else {return}
        isLoading=true
        defer {isLoading=false}
        do {
            let products=try await Product.products(for:[Self.proID,Self.trialID,Self.supportID])
            pro=products.first { $0.id==Self.proID }
            trial=products.first { $0.id==Self.trialID }
            support=products.first { $0.id==Self.supportID }
        }catch {
            message=["The App Store isn’t reachable right now. Try again later.","Der App Store ist gerade nicht erreichbar. Versuche es später erneut."]
        }
    }

    func purchase(_ product:Product,with action:PurchaseAction) async {
        guard purchasing==nil else {return}
        purchasing=product.id
        message=nil
        defer {purchasing=nil}
        do {
            switch try await action(product) {
            case .success(let result): await handle(result)
            case .pending: message=["Your purchase is waiting for approval.","Dein Kauf wartet auf Genehmigung."]
            case .userCancelled: break
            @unknown default: break
            }
        }catch {
            message=["The purchase couldn’t be completed. ","Der Kauf konnte nicht abgeschlossen werden. "].map { $0+error.localizedDescription }
        }
    }

    func restore() async {
        message=nil
        do {
            try await AppStore.sync()
            await refresh()
            message=isUnlocked ? ["MapHistory Pro has been restored.","MapHistory Pro wurde wiederhergestellt."]:
                ["No earlier Pro purchase was found for this Apple Account.","Für diesen Apple Account wurde kein früherer Pro-Kauf gefunden."]
        }catch StoreKitError.userCancelled {
        }catch {
            message=["Purchases couldn’t be restored. ","Käufe konnten nicht wiederhergestellt werden. "].map { $0+error.localizedDescription }
        }
    }

    /// Notices a purchase made on another device while the app was in the background.
    func refreshIfLocked() async {
        // Only looks for a missing purchase: a new one can be absent from the entitlements for a moment.
        if updates != nil,!isUnlocked,!isTrialActive,purchasing==nil {await refresh()}
    }

    private func refresh() async {
        var unlocked=false,end:Date?
        for await result in StoreKit.Transaction.currentEntitlements {
            guard case .verified(let transaction)=result,transaction.revocationDate==nil else {continue}
            switch transaction.productID {
            case Self.proID: unlocked=true
            case Self.trialID: end=Self.end(of:transaction)
            default: break
            }
        }
        isUnlocked=unlocked
        updateTrial(end)
    }

    private static func end(of trial:StoreKit.Transaction)->Date {trial.originalPurchaseDate.addingTimeInterval(Double(trialDays)*86_400)}

    private func updateTrial(_ end:Date?) {
        trialEnd=end
        isTrialActive=end.map { $0 > .now } ?? false
        expiry?.cancel()
        guard let end,isTrialActive else {return}
        expiry=Task { [weak self] in
            try? await Task.sleep(for:.seconds(end.timeIntervalSinceNow+1))
            if !Task.isCancelled {self?.isTrialActive=false}
        }
    }

    private func handle(_ result:VerificationResult<StoreKit.Transaction>) async {
        guard case .verified(let transaction)=result else {
            message=["A purchase couldn’t be verified and was ignored.","Ein Kauf konnte nicht bestätigt werden und wurde ignoriert."]
            return
        }
        if transaction.productID==Self.supportID {
            message=["Thank you for supporting MapHistory!","Danke für die Unterstützung von MapHistory!"]
        }else {
            // Entitlements also cover refunds and changes in Family Sharing.
            await refresh()
            if transaction.revocationDate==nil {
                // A new purchase can appear in currentEntitlements only a moment later.
                if transaction.productID==Self.proID {
                    isUnlocked=true
                    message=["Thank you! MapHistory Pro is unlocked.","Danke! MapHistory Pro ist freigeschaltet."]
                }else if transaction.productID==Self.trialID {
                    updateTrial(Self.end(of:transaction))
                    if isTrialActive {message=["Your free trial has started.","Dein kostenloser Test hat begonnen."]}
                }
            }
        }
        await transaction.finish()
    }
}

/// What the purchase screens of the apps say, in English and German.
@MainActor
enum ProText {
    struct Feature:Identifiable {
        let icon:String
        let name,detail:[String]
        var id:String {icon}
    }
    // The Mac and Apple TV apps name only each other, and the app for iPhone, iPad and Apple Vision Pro names all.
    #if os(iOS) || os(visionOS)
    private static let tools=["Import and export","Import und Export"]
    private static let family=["One purchase for iPhone, iPad, Vision Pro, Mac and Apple TV, for the whole family","Ein Kauf für iPhone, iPad, Vision Pro, Mac und Apple TV, für die ganze Familie"]
    static let lead=["Battles and cities in 3D. One purchase for all your devices. No subscription.","Schlachten und Städte in 3D. Ein Kauf für alle deine Geräte. Kein Abo."]
    #else
    private static let tools=["Import and export on the Mac","Import und Export auf dem Mac"]
    private static let family=["One purchase for Mac and Apple TV, for the whole family","Ein Kauf für Mac und Apple TV, für die ganze Familie"]
    static let lead=["Battles and cities in 3D. One purchase for Mac and Apple TV. No subscription.","Schlachten und Städte in 3D. Ein Kauf für Mac und Apple TV. Kein Abo."]
    #endif
    static let features=[
        Feature(icon:"flag.2.crossed",name:["Battles in 3D","Schlachten in 3D"],detail:["From Trafalgar to Sedan, on real terrain and at sea","Von Trafalgar bis Sedan, auf echtem Gelände und auf See"]),
        Feature(icon:"building.columns",name:["Cities in 3D","Städte in 3D"],detail:["Walk around ancient Rome and Athens","Das antike Rom und Athen aus der Nähe"]),
        Feature(icon:"play.circle",name:["Development of cities","Entwicklung der Städte"],detail:["See cities grow through the centuries","Städte durch die Jahrhunderte wachsen sehen"]),
        Feature(icon:"square.and.arrow.up.on.square",name:tools,detail:["Your own maps, terrain and models, and files for GIS","Eigene Karten, Gelände und Modelle sowie Dateien für GIS"]),
        Feature(icon:"person.2",name:["Family Sharing","Familienfreigabe"],detail:family)
    ]
    static let free=["The whole history archive, all maps, journeys, regional maps, research and all battles on the 2D map stay free.",
                     "Das ganze Geschichtsarchiv, alle Karten, Reisen, regionalen Karten, die Forschung und alle Schlachten auf der 2D-Karte bleiben kostenlos."]
    static let trial=["Try free for \(ProStore.trialDays) days","\(ProStore.trialDays) Tage kostenlos testen"]
    static let restore=["Restore purchases","Käufe wiederherstellen"]
    static let tip=["A one-time tip supports the work on MapHistory. It doesn’t unlock anything.","Ein einmaliges Trinkgeld unterstützt die Arbeit an MapHistory. Es schaltet nichts frei."]
    /// Said before the trial starts: how long it is and what follows.
    static var trialTerms:[String] {
        let price=ProStore.shared.pro?.displayPrice
        return ["All of Pro for \(ProStore.trialDays) days. The trial ends by itself and costs nothing. Afterwards, Pro features need MapHistory Pro\(price.map { " for \($0)" } ?? ""), paid once.",
                "Alles aus Pro für \(ProStore.trialDays) Tage. Der Test endet von selbst und kostet nichts. Danach brauchen die Pro-Funktionen MapHistory Pro\(price.map { " für \($0)" } ?? ""), einmalig bezahlt."]
    }
    static var unlock:[String] {
        let store=ProStore.shared
        if let price=store.pro?.displayPrice {return ["Unlock forever for \(price)","Für immer freischalten für \(price)"]}
        return store.isLoading ? ["Loading…","Wird geladen …"]:["Not available. Try again","Nicht verfügbar. Erneut versuchen"]
    }
    static func support(_ price:String)->[String] {["Tip \(price)","Trinkgeld \(price)"]}
    /// Whether Pro is unlocked or the trial runs, or nil if it was never tried.
    static var status:[String]? {
        let store=ProStore.shared
        if store.isUnlocked {return ["Unlocked. Thank you!","Freigeschaltet. Danke!"]}
        guard let end=store.trialEnd else {return nil}
        func date(_ language:String)->String {end.formatted(Date.FormatStyle(date:.abbreviated,time:store.isTrialActive ? .shortened:.omitted,locale:Locale(identifier:language)))}
        return store.isTrialActive ? ["Your free trial runs until \(date("en_GB")).","Dein kostenloser Test läuft bis \(date("de"))."]:
            ["Your free trial ended on \(date("en_GB")).","Dein kostenloser Test endete am \(date("de"))."]
    }
}
