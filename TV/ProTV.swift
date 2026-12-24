import SwiftUI
import StoreKit

/// A small sign on what needs Pro.
struct ProMark: View {
    var body: some View {
        if !ProStore.shared.hasPro {
            Text(verbatim:"Pro").font(.system(size:18,weight:.bold)).foregroundStyle(.white)
                .padding(.horizontal,10).padding(.vertical,2).background(Color.accent,in:Capsule())
                .overlay {Capsule().strokeBorder(.white.opacity(0.8),lineWidth:1.5)}
        }
    }
}

/// Shows its content with Pro, otherwise the purchase screen in its place.
struct NeedsPro<Content:View>: View {
    let title:[String]
    @ViewBuilder let content:Content
    var body: some View {
        if ProStore.shared.hasPro {content} else {ProTV(title:title)}
    }
}

/// The purchase screen: what Pro contains on the left, trial, purchase and tip on the right.
struct ProTV: View {
    /// What the viewer wanted to open.
    var title:[String]?=nil
    /// Called once Pro is unlocked, for example to close a sheet.
    var unlocked:()->Void={}
    @Environment(\.purchase) private var purchase
    @AppStorage("languageDE") private var de=Lang.preferred
    private enum Field {case trial,unlock}
    @FocusState private var focus:Field?
    private var tr:Lang {Lang(de:de)}
    private let store=ProStore.shared

    var body: some View {
        HStack(alignment:.center,spacing:90) {
            VStack(alignment:.leading,spacing:26) {
                if let title {Text(tr(title)).font(.label).foregroundStyle(Color.accent)}
                Text(verbatim:"MapHistory Pro").font(.story(64))
                Text(tr(ProText.lead)).font(.copy).foregroundStyle(Color.quiet)
                ForEach(ProText.features) { feature in
                    HStack(spacing:22) {
                        Badge(icon:feature.icon,color:.accent,size:56)
                        VStack(alignment:.leading,spacing:2) {
                            Text(tr(feature.name)).font(.system(size:28,weight:.semibold))
                            Text(tr(feature.detail)).font(.small).foregroundStyle(Color.quiet)
                        }
                    }.accessibilityElement(children:.combine)
                }
                Text(tr(ProText.free)).font(.small).foregroundStyle(Color.quiet).padding(.top,8)
            }.fixedSize(horizontal:false,vertical:true).frame(maxWidth:.infinity,alignment:.leading)
            VStack(spacing:22) {
                if let status=ProText.status {Text(tr(status)).font(.label)}
                if !store.isUnlocked {
                    if store.canStartTrial,let trial=store.trial {
                        Button {buy(trial)} label: {label(ProText.trial,trial)}.buttonStyle(.tv(.prominent)).focused($focus,equals:.trial)
                        Text(tr(ProText.trialTerms)).font(.small).foregroundStyle(Color.quiet).padding(.bottom,12)
                    }
                    Button {
                        if let pro=store.pro {buy(pro)} else {Task {await store.loadProducts()}}
                    } label: {label(ProText.unlock,store.pro)}
                        .buttonStyle(.tv(store.canStartTrial ? .plain:.prominent)).focused($focus,equals:.unlock)
                    Button {Task {await store.restore()}} label: {label(ProText.restore,nil)}.buttonStyle(.tv)
                }
                if let support=store.support {
                    Button {buy(support)} label: {label(ProText.support(support.displayPrice),support)}.buttonStyle(.tv).padding(.top,18)
                    Text(tr(ProText.tip)).font(.small).foregroundStyle(Color.quiet)
                }
                if let message=store.message {Text(tr(message)).font(.label).foregroundStyle(Color.accent)}
                Text(tr("Terms of Use: ","Nutzungsbedingungen: ")+"apple.com/legal/internet-services/itunes/dev/stdeula\n"+tr("Privacy: ","Datenschutz: ")+"h3pdesign.github.io/MapHistory/privacy.html")
                    .font(.system(size:18)).foregroundStyle(Color.quiet).padding(.top,12)
            }
            .multilineTextAlignment(.center).fixedSize(horizontal:false,vertical:true)
            .frame(width:640).focusSection()
            // Stays focusable while a purchase runs: a disabled button would lose the focus of the remote.
            .opacity(store.purchasing==nil ? 1:0.6)
        }
        .padding(.horizontal,100).frame(maxWidth:.infinity,maxHeight:.infinity)
        .foregroundStyle(Color.ink).background(.white).ignoresSafeArea()
        .defaultFocus($focus,store.canStartTrial ? .trial:.unlock)
        .onChange(of:store.canStartTrial) {_,can in if can {focus = .trial}}
        .onChange(of:store.hasPro) {_,has in if has {unlocked()}}
        .task {
            store.message=nil
            if store.pro==nil {await store.loadProducts()}
        }
    }
    private func label(_ title:[String],_ product:Product?)->some View {
        HStack(spacing:14) {
            if let product,store.purchasing==product.id {ProgressView()}
            Text(tr(title))
        }.frame(maxWidth:.infinity)
    }
    private func buy(_ product:Product) {Task {await store.purchase(product,with:purchase)}}
}
