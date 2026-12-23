import GameController
import SwiftUI

/// Input of a game controller since the last frame. The Siri Remote uses SwiftUI's own commands.
struct PadInput {
    var move=CGVector.zero      // right stick, and the left stick while the map fills the screen
    var turn=CGVector.zero      // left stick on 3D terrain
    var zoom=0.0                // triggers
    var step=0                  // shoulder buttons
    var toggleFull=false        // Y
    var isIdle:Bool {move == .zero && turn == .zero && zoom==0 && step==0 && !toggleFull}
}

@MainActor @Observable
final class GamePads {
    static let shared=GamePads()
    private(set) var connected=false
    @ObservationIgnored private var held=(left:false,right:false,y:false)
    #if DEBUG
    // Lets a UI test move the sticks, since a simulator has no controller.
    @ObservationIgnored private let demo:GCController? = UserDefaults.standard.string(forKey:"padDemo")==nil ? nil:GCController.withExtendedGamepad()
    #endif

    private init() {
        for name in [Notification.Name.GCControllerDidConnect,.GCControllerDidDisconnect] {
            NotificationCenter.default.addObserver(forName:name,object:nil,queue:.main) { _ in
                MainActor.assumeIsolated {GamePads.shared.refresh()}
            }
        }
        refresh()
    }
    private var pad:GCExtendedGamepad? {
        #if DEBUG
        if let gamepad=demo?.extendedGamepad {
            let values=(UserDefaults.standard.string(forKey:"padDemo") ?? "").split(separator:",").compactMap { Float($0) }
            if values.count==5 {
                gamepad.leftThumbstick.setValueForXAxis(values[0],yAxis:values[1])
                gamepad.rightThumbstick.setValueForXAxis(values[2],yAxis:values[3])
                gamepad.rightTrigger.setValue(max(0,values[4]))
                gamepad.leftTrigger.setValue(max(0,-values[4]))
            }
            return gamepad
        }
        #endif
        return GCController.controllers().lazy.compactMap(\.extendedGamepad).first
    }
    private func refresh() {connected=pad != nil}

    /// The left stick also produces focus moves, which a map that reads the stick has to ignore.
    var leftStickActive:Bool {
        guard let stick=pad?.leftThumbstick else {return false}
        return hypot(stick.xAxis.value,stick.yAxis.value)>0.15
    }
    func read(full:Bool,turns:Bool)->PadInput {
        guard let pad else {return PadInput()}
        func vector(_ stick:GCControllerDirectionPad)->CGVector {
            let x=Double(stick.xAxis.value),y=Double(stick.yAxis.value),size=hypot(x,y)
            // Ignore the resting drift, then ease in for fine movement.
            guard size>0.15 else {return .zero}
            let k=min(1,(size-0.15)/0.85)/size*min(1,size)
            return CGVector(dx:x*k,dy:-y*k)
        }
        var input=PadInput(move:vector(pad.rightThumbstick),zoom:Double(pad.rightTrigger.value-pad.leftTrigger.value))
        if abs(input.zoom)<0.05 {input.zoom=0}
        if full {
            let stick=vector(pad.leftThumbstick)
            if turns {input.turn=stick}
            else {input.move.dx+=stick.dx;input.move.dy+=stick.dy}
        }
        let l=pad.leftShoulder.isPressed,r=pad.rightShoulder.isPressed,top=pad.buttonY.isPressed
        if l && !held.left {input.step = -1}
        if r && !held.right {input.step=1}
        input.toggleFull=top && !held.y
        held=(l,r,top)
        return input
    }
}

/// Calls back once per frame while a view is on screen.
@MainActor
final class FrameClock: NSObject {
    private var link:CADisplayLink?
    private var last=0.0
    var tick:((Double)->Void)?
    func start() {
        guard link==nil else {return}
        last=0
        link=CADisplayLink(target:self,selector:#selector(frame))
        link?.add(to:.main,forMode:.common)
    }
    func stop() {link?.invalidate();link=nil}
    @objc private func frame(_ link:CADisplayLink) {
        if last>0 {tick?(min(0.1,link.timestamp-last))}
        last=link.timestamp
    }
}

extension View {
    /// Run an action on every frame, with the controller input since the last one.
    func onFrame(full:Bool=false,turns:Bool=false,_ action:@escaping (Double,PadInput)->Void)->some View {
        modifier(FrameLoop(full:full,turns:turns,action:action))
    }
    /// Take over the remote while a map fills the screen.
    func mapRemote(_ active:Bool,move:@escaping (Double,Double)->Void,select:@escaping ()->Void,hold:@escaping ()->Void,exit:@escaping ()->Void)->some View {
        overlay {
            if active {MapRemote(move:move,select:select,hold:hold,exit:exit)}
        }
    }
}

private struct FrameLoop: ViewModifier {
    let full,turns:Bool
    let action:(Double,PadInput)->Void
    @State private var clock=FrameClock()
    func body(content:Content)->some View {
        // The closure holds the current mode, so hand the clock a new one on each update.
        let _=clock.tick={ dt in action(dt,GamePads.shared.read(full:full,turns:turns)) }
        content.onAppear {clock.start()}.onDisappear {clock.stop()}
    }
}

private struct MapRemote: View {
    let move:(Double,Double)->Void
    let select,hold,exit:()->Void
    @FocusState private var focused:Bool
    var body: some View {
        Color.clear.contentShape(Rectangle())
            .focusable().focused($focused).focusEffectDisabled()
            .onMoveCommand { direction in
                guard !GamePads.shared.leftStickActive else {return}
                switch direction {
                case .left: move(-1,0)
                case .right: move(1,0)
                case .up: move(0,-1)
                case .down: move(0,1)
                default: break
                }
            }
            .onTapGesture(perform:select)
            .onLongPressGesture(perform:hold)
            .onExitCommand(perform:exit)
            .onAppear {focused=true}
            .accessibilityIdentifier("fullMap")
    }
}
