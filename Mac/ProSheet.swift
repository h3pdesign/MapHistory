import SwiftUI
import StoreKit

extension FocusedValues {
    @Entry var mapSession: MapSession?
}

/// The Pro entry in the app menu.
struct ProCommands: Commands {
    @FocusedValue(\.mapSession) private var session
    var body: some Commands {
        CommandGroup(replacing: .appSettings) {
            Button(session?.language == "de" ? "Einstellungen…" : "Settings…") { session?.send("settings") }
                .keyboardShortcut(",")
                .disabled(session == nil)
        }
        CommandMenu("Museum") {
            Group {
                Button(session?.language == "de" ? "Bibliothek" : "Library") { session?.send("library") }
                    .keyboardShortcut("l", modifiers: [.command, .shift])
                Button(session?.language == "de" ? "Objektinformationen" : "Exhibit inspector") { session?.toggleInspector() }
                    .keyboardShortcut("i", modifiers: [.command, .option])
                Divider()
                Button(session?.language == "de" ? "Weltgeschichte" : "World history") { session?.send("historyWorld") }
                    .keyboardShortcut("1")
                Button(session?.language == "de" ? "Expeditionen" : "Expeditions") { session?.send("forster") }
                    .keyboardShortcut("2")
                Button(session?.language == "de" ? "Schlachten" : "Battles") { session?.send("waterloo") }
                    .keyboardShortcut("3")
                Button(session?.language == "de" ? "Forschung" : "Research") { session?.send("researchView") }
                    .keyboardShortcut("4")
                Button(session?.language == "de" ? "Genealogie" : "Genealogy") { session?.send("genealogyView") }
                    .keyboardShortcut("5")
                Button(session?.language == "de" ? "Kunst und Musik" : "Art and music") { session?.send("artView") }
                    .keyboardShortcut("6")
            }
            .disabled(session == nil)
        }
        CommandGroup(after: .appInfo) {
            Button("Orbiseum Pro…") { session?.showsPro = true }.disabled(session == nil)
        }
    }
}

/// What Pro contains, with the trial, the purchase and a tip.
struct ProSheet: View {
    let german: Bool
    @Environment(\.dismiss) private var dismiss
    @Environment(\.purchase) private var purchase
    private let store = ProStore.shared
    private func tr(_ pair: [String]) -> String { pair[german ? 1 : 0] }

    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
                Image(nsImage: NSApp.applicationIconImage).resizable().frame(width: 64, height: 64).accessibilityHidden(true)
                VStack(spacing: 6) {
                    Text(verbatim: "Orbiseum Pro").font(.largeTitle.weight(.bold))
                    Text(tr(ProText.lead)).foregroundStyle(.secondary)
                }
                VStack(alignment: .leading, spacing: 11) {
                    ForEach(ProText.features) { feature in
                        HStack(spacing: 14) {
                            Image(systemName: feature.icon).font(.title2).foregroundStyle(.tint).frame(width: 32).accessibilityHidden(true)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(tr(feature.name)).font(.headline)
                                Text(tr(feature.detail)).font(.callout).foregroundStyle(.secondary)
                            }
                            Spacer(minLength: 0)
                        }
                        .accessibilityElement(children: .combine)
                    }
                }
                buttons
                Text(tr(ProText.free)).font(.footnote).foregroundStyle(.secondary)
                HStack(spacing: 16) {
                    Link(german ? "Nutzungsbedingungen" : "Terms of Use", destination: ProStore.terms)
                    Link(german ? "Datenschutz" : "Privacy Policy", destination: ProStore.privacy)
                }
                .font(.footnote)
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, 28).padding(.vertical, 22)
        }
        .frame(width: 480).frame(minHeight: 420, idealHeight: 720, maxHeight: 720)
        .overlay(alignment: .topTrailing) {
            Button(german ? "Schließen" : "Close", systemImage: "xmark") { dismiss() }
                .labelStyle(.iconOnly).buttonStyle(.glass(.clear)).buttonBorderShape(.circle)
                .keyboardShortcut(.cancelAction)
                .padding(14)
        }
        .onChange(of: store.hasPro) { _, unlocked in if unlocked { dismiss() } }
        .task {
            store.message = nil
            if store.pro == nil { await store.loadProducts() }
        }
    }

    private var buttons: some View {
        VStack(spacing: 12) {
            if let status = ProText.status { Text(tr(status)).font(.callout.weight(.medium)) }
            if !store.isUnlocked {
                if store.canStartTrial, let trial = store.trial {
                    Button { buy(trial) } label: { label(ProText.trial, store.trial) }.buttonStyle(.glassProminent)
                    Text(tr(ProText.trialTerms)).font(.footnote).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                    unlock.buttonStyle(.glass(.clear))
                } else {
                    unlock.buttonStyle(.glassProminent)
                }
                Button(tr(ProText.restore)) { Task { await store.restore() } }.buttonStyle(.glass(.clear)).controlSize(.regular)
            }
            if let support = store.support {
                Button { buy(support) } label: { Text(tr(ProText.support(support.displayPrice))) }.buttonStyle(.glass(.clear)).controlSize(.regular).padding(.top, 6)
                Text(tr(ProText.tip)).font(.footnote).foregroundStyle(.secondary)
            }
            if let message = store.message { Text(tr(message)).font(.callout) }
        }
        .controlSize(.large)
        .disabled(store.purchasing != nil)
    }

    private var unlock: some View {
        Button {
            if let pro = store.pro { buy(pro) } else { Task { await store.loadProducts() } }
        } label: { label(ProText.unlock, store.pro) }
    }

    private func label(_ title: [String], _ product: Product?) -> some View {
        HStack(spacing: 8) {
            if let product, store.purchasing == product.id { ProgressView().controlSize(.small) }
            Text(tr(title))
        }
        .frame(maxWidth: .infinity)
    }

    private func buy(_ product: Product) { Task { await store.purchase(product, with: purchase) } }
}
