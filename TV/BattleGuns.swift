import MetalKit
import SwiftUI

/// A gun on the terrain of a land battle, as src/battleGuns.js draws it.
struct GunMark: Equatable {
    let model:String
    /// Its place on the sheet, and the direction in which it fires in the same measure.
    let u,v:Double
    let aim:CGVector
    /// Length in points on the screen.
    let length:Double
    let colour:SIMD3<Float>
}

struct GunPlace {
    /// Rows from the model to the screen, and the direction to the viewer and the sun seen from the model.
    var x,y,z:SIMD4<Float>
    var eye,sun,army:SIMD4<Float>
}

extension TerrainCamera {
    /// The guns lie over the terrain like the signs, so that no slope cuts through them. They only hide one another.
    func place(_ gun:GunMark,in size:CGSize,on dem:Elevation)->GunPlace {
        let at=project(gun.u,gun.v,in:size,on:dem),far=max(1e-9,hypot(gun.aim.dx,gun.aim.dy)),c=gun.aim.dx/far,s=gun.aim.dy/far
        // From the model to the sheet: x points where the gun fires, y up, z to its right.
        func sheet(_ x:Double,_ y:Double,_ z:Double)->SIMD3<Double> {[c*x-s*z,s*x+c*z,y]}
        // From the sheet to the screen: right, up and towards the viewer.
        func screen(_ p:SIMD3<Double>)->SIMD3<Double> {
            let along=p.x*sin(yaw)+p.y*cos(yaw)
            return [p.x*cos(yaw)-p.y*sin(yaw),p.z*sin(pitch)-along*cos(pitch),along*sin(pitch)+p.z*cos(pitch)]
        }
        let a=screen(sheet(1,0,0))*gun.length,b=screen(sheet(0,1,0))*gun.length,d=screen(sheet(0,0,1))*gun.length
        // How far in front a gun stands, by its place on the level sheet.
        let deep=((gun.u-center.x)*aspect*sin(yaw)+(gun.v-center.y)*cos(yaw))*scale(size)*sin(pitch),reach=16*(size.width+size.height)
        func row(_ k:Int,_ by:Double,_ off:Double)->SIMD4<Float> {SIMD4(Float(a[k]*by),Float(b[k]*by),Float(d[k]*by),Float(off))}
        func seen(_ p:SIMD3<Double>)->SIMD4<Float> {
            let n=simd_normalize(p)
            return SIMD4(Float(simd_dot(n,sheet(1,0,0))),Float(simd_dot(n,sheet(0,1,0))),Float(simd_dot(n,sheet(0,0,1))),0)
        }
        return GunPlace(x:row(0,2/size.width,2*at.x/size.width-1),y:row(1,2/size.height,1-2*at.y/size.height),z:row(2,-1/reach,min(0.95,max(0.05,0.5-deep/reach))),
                        eye:seen([sin(yaw)*sin(pitch),cos(yaw)*sin(pitch),cos(pitch)]),sun:seen([-0.72,-0.52,0.8]),army:SIMD4(gun.colour,1))
    }
}

/// The models of the guns, each loaded once, when a battle shows it.
@MainActor
final class GunModels {
    private var buffers:[String:MTLBuffer?]=[:]
    func buffer(_ id:String,_ device:MTLDevice?)->MTLBuffer? {
        if let ready=buffers[id] {return ready}
        let data=CollectionFiles.data("guns/"+id+".mesh") ?? Data()
        let next=data.isEmpty ? nil:data.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:data.count,options:.storageModeShared) }
        buffers[id]=next
        return next
    }
}

extension Battle {
    /// The guns of the batteries that stand on the field. They grow faster with the zoom than the signs, which move above them.
    func guns(_ t:Double,_ camera:TerrainCamera)->[Int:GunMark] {
        guard sea==nil,camera.pitch>0 else {return [:]}
        // They rise with the map when it changes between the plan and the 3D view.
        let length=Self.length(camera.zoom)*min(1,camera.pitch/0.3)
        var marks:[Int:GunMark]=[:]
        for (i,unit) in troops.enumerated() {
            guard let model=unit.gun,let at=unit.position(t) else {continue}
            let aim=aim(i,at,t),c=UIColor(Color(hex:armies[unit.army].color)).cgColor.components ?? [0,0,0]
            marks[i]=GunMark(model:model,u:at.x/1200,v:at.y/height,aim:CGVector(dx:(aim.x-at.x)/1200*camera.aspect,dy:(aim.y-at.y)/height),length:length,colour:SIMD3(Float(c[0]),Float(c[1]),Float(c[2])))
        }
        return marks
    }
    static func length(_ zoom:Double)->Double {min(270,72*pow(zoom,0.55))}
    /// A battery points where it fires, or where it fires next or fired last. Others point at the enemy.
    private func aim(_ i:Int,_ at:CGPoint,_ t:Double)->CGPoint {
        func wait(_ f:Fire)->Double {t<f.from ? f.from-t:t>=f.to ? t-f.to+0.01:0}
        if let shot=fire.filter({ $0.unit==i }).min(by:{ wait($0)<wait($1) }) {return CGPoint(x:shot.x,y:shot.y)}
        let others=troops.filter { $0.army != troops[i].army }.compactMap { $0.position(t) }
        guard !others.isEmpty else {return CGPoint(x:at.x+1,y:at.y)}
        return CGPoint(x:others.map(\.x).reduce(0,+)/Double(others.count),y:others.map(\.y).reduce(0,+)/Double(others.count))
    }
}
