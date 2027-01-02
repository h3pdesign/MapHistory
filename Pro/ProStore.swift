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
    static let privacy=URL(string:"https://orbiseum.com/privacy.html")!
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
            message=["The App Store isn’t reachable right now. Try again later.","Der App Store ist gerade nicht erreichbar. Versuche es später erneut.","L’App Store n’est pas accessible pour le moment. Réessayez plus tard.","La App Store no está disponible en este momento. Inténtalo más tarde.","App Store kan ikke nås lige nu. Prøv igen senere."]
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
            case .pending: message=["Your purchase is waiting for approval.","Dein Kauf wartet auf Genehmigung.","Votre achat est en attente d’approbation.","Tu compra está pendiente de aprobación.","Dit køb afventer godkendelse."]
            case .userCancelled: break
            @unknown default: break
            }
        }catch {
            message=["The purchase couldn’t be completed. ","Der Kauf konnte nicht abgeschlossen werden. ","L’achat n’a pas pu être effectué. ","No se pudo completar la compra. ","Købet kunne ikke gennemføres. "].map { $0+error.localizedDescription }
        }
    }

    func restore() async {
        message=nil
        do {
            try await AppStore.sync()
            await refresh()
            message=isUnlocked ? ["Orbiseum Pro has been restored.","Orbiseum Pro wurde wiederhergestellt.","Orbiseum Pro a été restauré.","Orbiseum Pro se ha restaurado.","Orbiseum Pro er gendannet."]:
                ["No earlier Pro purchase was found for this Apple Account.","Für diesen Apple Account wurde kein früherer Pro-Kauf gefunden.","Aucun achat de Pro n’a été trouvé pour ce compte Apple.","No se encontró ninguna compra anterior de Pro para esta cuenta de Apple.","Der blev ikke fundet et tidligere køb af Pro til denne Apple-konto."]
        }catch StoreKitError.userCancelled {
        }catch {
            message=["Purchases couldn’t be restored. ","Käufe konnten nicht wiederhergestellt werden. ","Les achats n’ont pas pu être restaurés. ","No se pudieron restaurar las compras. ","Købene kunne ikke gendannes. "].map { $0+error.localizedDescription }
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
            message=["A purchase couldn’t be verified and was ignored.","Ein Kauf konnte nicht bestätigt werden und wurde ignoriert.","Un achat n’a pas pu être vérifié et a été ignoré.","No se pudo verificar una compra y se ha ignorado.","Et køb kunne ikke bekræftes og blev ignoreret."]
            return
        }
        if transaction.productID==Self.supportID {
            message=["Thank you for supporting Orbiseum!","Danke für die Unterstützung von Orbiseum!","Merci de soutenir Orbiseum !","¡Gracias por apoyar Orbiseum!","Tak for din støtte til Orbiseum!"]
        }else {
            // Entitlements also cover refunds and changes in Family Sharing.
            await refresh()
            if transaction.revocationDate==nil {
                // A new purchase can appear in currentEntitlements only a moment later.
                if transaction.productID==Self.proID {
                    isUnlocked=true
                    message=["Thank you! Orbiseum Pro is unlocked.","Danke! Orbiseum Pro ist freigeschaltet.","Merci ! Orbiseum Pro est débloqué.","¡Gracias! Orbiseum Pro está desbloqueado.","Tak! Orbiseum Pro er låst op."]
                }else if transaction.productID==Self.trialID {
                    updateTrial(Self.end(of:transaction))
                    if isTrialActive {message=["Your free trial has started.","Dein kostenloser Test hat begonnen.","Votre essai gratuit a commencé.","Tu prueba gratuita ha comenzado.","Din gratis prøveperiode er begyndt."]}
                }
            }
        }
        await transaction.finish()
    }
}

/// What the purchase screens of the apps say, in English, German, French, Spanish and Danish.
/// Mac and Apple TV use the first two.
@MainActor
enum ProText {
    struct Feature:Identifiable {
        let icon:String
        let name,detail:[String]
        var id:String {icon}
    }
    #if os(iOS) || os(visionOS)
    private static let tools=["Import and export","Import und Export","Importation et exportation","Importar y exportar","Import og eksport"]
    #else
    private static let tools=["Import and export on the Mac","Import und Export auf dem Mac","Importation et exportation sur le Mac","Importar y exportar en el Mac","Import og eksport på Mac"]
    #endif
    private static let family=["One purchase for iPhone, iPad, Vision Pro, Mac and Apple TV, for the whole family","Ein Kauf für iPhone, iPad, Vision Pro, Mac und Apple TV, für die ganze Familie","Un seul achat pour iPhone, iPad, Vision Pro, Mac et Apple TV, pour toute la famille","Una sola compra para iPhone, iPad, Vision Pro, Mac y Apple TV, para toda la familia","Ét køb til iPhone, iPad, Vision Pro, Mac og Apple TV, til hele familien"]
    static let lead=["Battles and cities in 3D. One purchase for all your devices. No subscription.","Schlachten und Städte in 3D. Ein Kauf für alle Geräte. Kein Abo.","Batailles et villes en 3D. Un seul achat pour tous vos appareils. Sans abonnement.","Batallas y ciudades en 3D. Una sola compra para todos tus dispositivos. Sin suscripción.","Slag og byer i 3D. Ét køb til alle dine enheder. Intet abonnement."]
    static let features=[
        Feature(icon:"flag.2.crossed",name:["Battles in 3D","Schlachten in 3D","Batailles en 3D","Batallas en 3D","Slag i 3D"],detail:["From Trafalgar to Sedan, on real terrain and at sea","Von Trafalgar bis Sedan, auf echtem Gelände und auf See","De Trafalgar à Sedan, sur le terrain réel et en mer","De Trafalgar a Sedán, en terreno real y en el mar","Fra Trafalgar til Sedan, i ægte terræn og til søs"]),
        Feature(icon:"building.columns",name:["Cities in 3D","Städte in 3D","Villes en 3D","Ciudades en 3D","Byer i 3D"],detail:["Walk around ancient Rome and Athens","Das antike Rom und Athen aus der Nähe","Promenez-vous dans la Rome et l’Athènes antiques","Recorre la Roma y la Atenas antiguas","Gå rundt i oldtidens Rom og Athen"]),
        Feature(icon:"play.circle",name:["Development of cities","Entwicklung der Städte","Développement des villes","Desarrollo de las ciudades","Byernes udvikling"],detail:["See cities grow through the centuries","Städte durch die Jahrhunderte wachsen sehen","Voyez les villes grandir au fil des siècles","Mira cómo crecen las ciudades a lo largo de los siglos","Se byer vokse gennem århundrederne"]),
        Feature(icon:"square.and.arrow.up.on.square",name:tools,detail:["Your own maps, terrain and models, and files for GIS","Eigene Karten, Gelände und Modelle sowie Dateien für GIS","Vos propres cartes, terrains et modèles, et des fichiers pour SIG","Tus propios mapas, terrenos y modelos, y archivos para SIG","Dine egne kort, terræner og modeller samt filer til GIS"]),
        Feature(icon:"person.2",name:["Family Sharing","Familienfreigabe","Partage familial","Compartir en familia","Familiedeling"],detail:family)
    ]
    static let free=["The whole history archive, all maps, journeys, regional maps, research and all battles on the 2D map stay free.",
                     "Das ganze Geschichtsarchiv, alle Karten, Reisen, regionalen Karten, die Forschung und alle Schlachten auf der 2D-Karte bleiben kostenlos.","Toutes les archives d’histoire, toutes les cartes, les voyages, les cartes régionales, la recherche et toutes les batailles sur la carte 2D restent gratuits.","Todo el archivo histórico, todos los mapas, los viajes, los mapas regionales, la investigación y todas las batallas en el mapa 2D siguen siendo gratis.","Hele det historiske arkiv, alle kort, rejser, regionale kort, forskningen og alle slag på 2D-kortet er fortsat gratis."]
    static let trial=["Try free for \(ProStore.trialDays) days","\(ProStore.trialDays) Tage kostenlos testen","Essayer gratuitement pendant \(ProStore.trialDays) jours","Probar gratis durante \(ProStore.trialDays) días","Prøv gratis i \(ProStore.trialDays) dage"]
    static let restore=["Restore purchases","Käufe wiederherstellen","Restaurer les achats","Restaurar compras","Gendan køb"]
    static let tip=["A one-time tip supports the work on Orbiseum. It doesn’t unlock anything.","Ein einmaliges Trinkgeld unterstützt die Arbeit an Orbiseum. Es schaltet nichts frei.","Un pourboire unique soutient le travail sur Orbiseum. Il ne débloque rien.","Una propina única apoya el trabajo en Orbiseum. No desbloquea nada.","Drikkepenge som engangsbeløb støtter arbejdet med Orbiseum. De låser ikke noget op."]
    /// Said before the trial starts: how long it is and what follows.
    static var trialTerms:[String] {
        let price=ProStore.shared.pro?.displayPrice
        return ["All of Pro for \(ProStore.trialDays) days. The trial ends by itself and costs nothing. Afterwards, Pro features need Orbiseum Pro\(price.map { " for \($0)" } ?? ""), paid once.",
                "Alles aus Pro für \(ProStore.trialDays) Tage. Der Test endet von selbst und kostet nichts. Danach brauchen die Pro-Funktionen Orbiseum Pro\(price.map { " für \($0)" } ?? ""), einmalig bezahlt.",
                "Tout Pro pendant \(ProStore.trialDays) jours. L’essai se termine de lui-même et ne coûte rien. Ensuite, les fonctions Pro nécessitent Orbiseum Pro\(price.map { " pour \($0)" } ?? ""), payé une seule fois.",
                "Todo Pro durante \(ProStore.trialDays) días. La prueba termina por sí sola y no cuesta nada. Después, las funciones Pro requieren Orbiseum Pro\(price.map { " por \($0)" } ?? ""), con un pago único.",
                "Hele Pro i \(ProStore.trialDays) dage. Prøveperioden slutter af sig selv og koster ikke noget. Derefter kræver Pro-funktionerne Orbiseum Pro\(price.map { " til \($0)" } ?? ""), betalt én gang."]
    }
    static var unlock:[String] {
        let store=ProStore.shared
        if let price=store.pro?.displayPrice {return ["Unlock forever for \(price)","Für immer freischalten für \(price)","Débloquer pour toujours pour \(price)","Desbloquear para siempre por \(price)","Lås op for altid for \(price)"]}
        return store.isLoading ? ["Loading…","Wird geladen …","Chargement…","Cargando…","Indlæser …"]:["Not available. Try again","Nicht verfügbar. Erneut versuchen","Indisponible. Réessayer","No disponible. Inténtalo de nuevo","Ikke tilgængelig. Prøv igen"]
    }
    static func support(_ price:String)->[String] {["Tip \(price)","Trinkgeld \(price)","Pourboire de \(price)","Propina de \(price)","Drikkepenge \(price)"]}
    /// Whether Pro is unlocked or the trial runs, or nil if it was never tried.
    static var status:[String]? {
        let store=ProStore.shared
        if store.isUnlocked {return ["Unlocked. Thank you!","Freigeschaltet. Danke!","Débloqué. Merci !","Desbloqueado. ¡Gracias!","Låst op. Tak!"]}
        guard let end=store.trialEnd else {return nil}
        func date(_ language:String)->String {end.formatted(Date.FormatStyle(date:.abbreviated,time:store.isTrialActive ? .shortened:.omitted,locale:Locale(identifier:language)))}
        return store.isTrialActive ? ["Your free trial runs until \(date("en_GB")).","Dein kostenloser Test läuft bis \(date("de")).","Votre essai gratuit dure jusqu’au \(date("fr")).","Tu prueba gratuita dura hasta el \(date("es")).","Din gratis prøveperiode løber til \(date("da"))."]:
            ["Your free trial ended on \(date("en_GB")).","Dein kostenloser Test endete am \(date("de")).","Votre essai gratuit s’est terminé le \(date("fr")).","Tu prueba gratuita terminó el \(date("es")).","Din gratis prøveperiode sluttede \(date("da"))."]
    }
}
