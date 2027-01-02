import SwiftUI
import StoreKit

/// What Pro contains, with the trial, the purchase and a tip.
struct ProScreen: View {
    let language: String
    @Environment(\.dismiss) private var dismiss
    @Environment(\.purchase) private var purchase
    private let store = ProStore.shared
    private func tr(_ texts: [String]) -> String { MapSession.text(texts, in: language) }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 22) {
                    VStack(spacing: 6) {
                        Text(verbatim: "Orbiseum Pro").font(.largeTitle.weight(.bold))
                        Text(tr(ProText.lead)).foregroundStyle(.secondary)
                    }
                    VStack(alignment: .leading, spacing: 14) {
                        ForEach(ProText.features) { feature in
                            HStack(spacing: 14) {
                                Image(systemName: feature.icon).font(.title2).foregroundStyle(.tint).frame(width: 36).accessibilityHidden(true)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(tr(feature.name)).font(.headline)
                                    Text(tr(feature.detail)).font(.callout).foregroundStyle(.secondary)
                                }
                                Spacer(minLength: 0)
                            }
                            .multilineTextAlignment(.leading)
                            .accessibilityElement(children: .combine)
                        }
                    }
                    buttons
                    Text(tr(ProText.free)).font(.footnote).foregroundStyle(.secondary)
                    HStack(spacing: 20) {
                        Link(tr(["Terms of Use", "Nutzungsbedingungen", "Conditions d’utilisation", "Condiciones de uso", "Vilkår for brug"]), destination: ProStore.terms)
                        Link(tr(["Privacy Policy", "Datenschutz", "Confidentialité", "Política de privacidad", "Privatlivspolitik"]), destination: ProStore.privacy)
                    }
                    .font(.footnote)
                }
                .multilineTextAlignment(.center)
                .frame(maxWidth: 480)
                .padding(.horizontal, 24).padding(.bottom, 24)
                .frame(maxWidth: .infinity)
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(tr(["Close", "Schließen", "Fermer", "Cerrar", "Luk"]), systemImage: "xmark") { dismiss() }
                }
            }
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
                    Button { buy(trial) } label: { label(ProText.trial, trial) }.mainButton()
                    Text(tr(ProText.trialTerms)).font(.footnote).foregroundStyle(.secondary)
                    unlock.storeButton()
                } else {
                    unlock.mainButton()
                }
                Button(tr(ProText.restore)) { Task { await store.restore() } }.storeButton().padding(.top, 2)
            }
            if let support = store.support {
                Button { buy(support) } label: { Text(tr(ProText.support(support.displayPrice))) }.storeButton().padding(.top, 8)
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
            if let product, store.purchasing == product.id { ProgressView() }
            Text(tr(title))
        }
        .frame(maxWidth: .infinity)
    }

    private func buy(_ product: Product) { Task { await store.purchase(product, with: purchase) } }
}

private extension View {
    /// The one filled button. Its accent is light in the dark, where white text would hardly be readable.
    @ViewBuilder func mainButton() -> some View {
        #if os(visionOS)
        buttonStyle(.borderedProminent).foregroundStyle(Color(uiColor: .onAccent))
        #else
        if #available(iOS 26, *) {
            buttonStyle(.glassProminent)
        } else {
            buttonStyle(.borderedProminent).foregroundStyle(Color(uiColor: .onAccent))
        }
        #endif
    }

    @ViewBuilder func storeButton() -> some View {
        #if os(visionOS)
        buttonStyle(.bordered)
        #else
        if #available(iOS 26, *) {
            buttonStyle(.glass(.clear))
        } else {
            buttonStyle(.bordered)
        }
        #endif
    }
}
