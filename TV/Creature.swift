import Foundation

/// The skin of an animal: chains of round bodies that melt into each other, as src/biology/creature.js builds them. JavaScript would
/// need many seconds for it on an Apple TV, so it is done here. src/tv/creature.js sends the chains and paints the coat.
final class CreatureKit {
    /// A stretch of a chain: both ends with place, radius and width across, how softly it melts, its bone and colour, the number of its chain, whether that takes away, and whether it belongs to the face.
    private struct Stretch {
        let a,b:SIMD3<Float>
        let ra,rb,wa,wb,k:Float
        let bone,line:Int
        let cut,face:Bool
        let colour,d:SIMD3<Float>
        let l,lean:Float
        init(_ v:UnsafeBufferPointer<Float>,_ o:Int) {
            a=SIMD3(v[o],v[o+1],v[o+2]);ra=v[o+3];wa=v[o+4]
            b=SIMD3(v[o+5],v[o+6],v[o+7]);rb=v[o+8];wb=v[o+9]
            k=v[o+10];bone=Int(v[o+11]);colour=SIMD3(v[o+12],v[o+13],v[o+14]);line=Int(v[o+15]);cut=v[o+16]>0;face=v[o+17]>0
            d=b-a
            let square=(d*d).sum()
            l=square==0 ? 1e-9:square
            let grow=max(-0.9,min(0.9,(rb-ra)/l.squareRoot()))
            lean=l>1e-8 ? grow/(1-grow*grow).squareRoot():0
        }
        @inline(__always) func near(_ p:SIMD3<Float>)->Float {
            let from=p-a,o=(from*d).sum()/l,w=wa+(wb-wa)*max(0,min(1,o))
            var t=o,flat=from
            if lean != 0 {flat.z/=w;t=o+max(0,(flat*flat).sum()/l-o*o).squareRoot()*lean}
            t=max(0,min(1,t))
            var q=from-d*t
            q.z/=w
            return ((q*q).sum().squareRoot()-ra-(rb-ra)*t)*min(1,w)
        }
        /// The corners of the box around it.
        var low:SIMD3<Float> {pointwiseMin(a-SIMD3(ra,ra,ra*max(1,wa)),b-SIMD3(rb,rb,rb*max(1,wb)))}
        var high:SIMD3<Float> {pointwiseMax(a+SIMD3(ra,ra,ra*max(1,wa)),b+SIMD3(rb,rb,rb*max(1,wb)))}
    }
    /// A corner of the shader `skin` in scripts/tv-sea.mjs.
    private struct Corner {
        var at,normal:(Float,Float,Float)
        /// Root of the colour, so that dark coats keep their steps.
        var colour,bones,weights:SIMD4<UInt8>
    }
    private struct Skin {var at,normal,colour:[SIMD3<Float>];var bones,weights:[SIMD4<UInt8>];var index:[UInt32]}
    private var bare:Skin?
    private var ready:[String:(corners:[Corner],index:[UInt32])]=[:]

    /// Seven numbers for each corner: place, how far it looks up, and colour. The rest waits for `dress`. soft: how often the light on the skin is evened out.
    func skin(_ data:Data,_ fine:Int,_ soft:Int)->[Float] {
        let parts=data.withUnsafeBytes { raw in
            let v=raw.bindMemory(to:Float.self)
            return stride(from:0,to:v.count-17,by:18).map { Stretch(v,$0) }
        }
        var lines:[Range<Int>]=[]
        for i in parts.indices {if i>0,parts[i].line==parts[i-1].line {lines[lines.count-1]=lines[lines.count-1].lowerBound..<i+1}else {lines.append(i..<i+1)}}
        var low=SIMD3<Float>(repeating:1e9),high = -low,near=low,far=high
        for s in parts where !s.cut {
            low=pointwiseMin(low,s.low);high=pointwiseMax(high,s.high)
            if s.face {near=pointwiseMin(near,s.low-s.k*0.3);far=pointwiseMax(far,s.high+s.k*0.3)}
        }
        guard low.x<high.x else {return []}
        let step=(high-low).max()/Float(fine),room=SIMD3(repeating:(parts.map(\.k).max() ?? 0)*0.5)
        // The head is made with a finer net than the body. The two overlap by one cell of the coarse one.
        let wide=(far-near).max(),dense=max(step/3,wide/(Float(fine)*0.62))
        var made=Skin(at:[],normal:[],colour:[],bones:[],weights:[],index:[])
        if wide>0,dense<step*0.8 {
            let inner=(near+step,far-step)
            net(parts,lines,low-room,high+room,step,soft,&made) { p in !(all(p .> inner.0) && all(p .< inner.1)) }
            net(parts,lines,near-dense*2,far+dense*2,dense,soft,&made) { p in all(p .> near) && all(p .< far) }
        }else {net(parts,lines,low-room,high+room,step,soft,&made,nil)}
        bare=made
        var out=[Float]();out.reserveCapacity(made.at.count*7)
        for i in made.at.indices {out+=[made.at[i].x,made.at[i].y,made.at[i].z,made.normal[i].y,made.colour[i].x,made.colour[i].y,made.colour[i].z]}
        return out
    }
    private func net(_ parts:[Stretch],_ lines:[Range<Int>],_ from:SIMD3<Float>,_ to:SIMD3<Float>,_ step:Float,_ soft:Int,_ made:inout Skin,_ keep:((SIMD3<Float>)->Bool)?) {
        let low=from-step*3,high=to+step*3,B=8
        let size=(0..<3).map { Int((((high[$0]-low[$0])/step+1)/Float(B)).rounded(.up))*B },nx=size[0],ny=size[1],nz=size[2],by=ny/B,bz=nz/B
        var field=[Float](repeating:9,count:nx*ny*nz),around=[[Int32]](repeating:[],count:nx/B*by*bz)
        let R=Float(B-1)/2*step*Float(3).squareRoot()
        /// Within a chain the nearest stretch counts, chains melt into each other. What cuts takes away.
        @Sendable func melt(_ list:[(Int32,Bool)],_ p:SIMD3<Float>)->Float {
            var e:Float=9,o=0
            while o<list.count {
                var d:Float=9
                let first=parts[Int(list[o].0)]
                repeat {d=min(d,parts[Int(list[o].0)].near(p));o+=1} while o<list.count && !list[o].1
                let k=first.k
                if first.cut {let h=max(0,k-abs(e+d));e=max(e,-d)+h*h/(4*k)}else {let h=max(0,k-abs(d-e));e=min(d,e)-h*h/(4*k)}
            }
            return e
        }
        // Only blocks that the skin passes are looked at point by point.
        field.withUnsafeMutableBufferPointer { field in around.withUnsafeMutableBufferPointer { around in
            nonisolated(unsafe) let field=field,around=around
            DispatchQueue.concurrentPerform(iterations:nx/B*by) { piece in
                let i=piece/by*B,j=piece%by*B
                var far=[Float](repeating:0,count:parts.count),list:[(Int32,Bool)]=[]
                for m in stride(from:0,to:nz,by:B) {
                    let middle=low+SIMD3(Float(i)+3.5,Float(j)+3.5,Float(m)+3.5)*step
                    var least:Float=1e9
                    list.removeAll(keepingCapacity:true)
                    for line in lines {
                        var d:Float=1e9
                        for o in line {far[o]=parts[o].near(middle);d=min(d,far[o])}
                        let first=parts[line.lowerBound]
                        if !first.cut {least=min(least,d)}
                        if d<first.k+R*2.2 {
                            var fresh=true
                            for o in line where far[o]<=d+R*2.2 {list.append((Int32(o),fresh));fresh=false}
                        }
                    }
                    let e=melt(list,middle),out=abs(e)>R*1.25+step*2
                    if !out {around[((i/B)*by+j/B)*bz+m/B]=parts.indices.filter { o in parts[o].cut ? far[o]<R*1.2+step*2:far[o]<least+R*2.2+(parts[o].k*0.35+step*0.8)*6 }.map(Int32.init)}
                    for u in i..<i+B {for v in j..<j+B {
                        let o=(u*ny+v)*nz
                        for w in m..<m+B {field[o+w]=out ? e:melt(list,low+SIMD3(Float(u),Float(v),Float(w))*step)}
                    }}
                }
            }
        }}
        // Surface nets: one point in each cell that the skin passes.
        var at:[SIMD3<Float>]=[],index:[UInt32]=[],block:[Int32]=[],cell=[Int32](repeating:-1,count:nx*ny*nz)
        let corner=[0,1,nz,nz+1,ny*nz,ny*nz+1,ny*nz+nz,ny*nz+nz+1],edges=[(0,1),(0,2),(0,4),(1,3),(1,5),(2,3),(2,6),(3,7),(4,5),(4,6),(5,7),(6,7)]
        for bi in 0..<nx/B {for bj in 0..<by {for bm in 0..<bz {
            let q=(bi*by+bj)*bz+bm
            // A cell may reach into the next block, so those beside one that is passed count too.
            for i in bi*B..<min(nx-1,bi*B+B) {for j in bj*B..<min(ny-1,bj*B+B) {for m in bm*B..<min(nz-1,bm*B+B) {
                if around[q].isEmpty,i%B<B-1,j%B<B-1,m%B<B-1 {continue}
                let o=(i*ny+j)*nz+m
                var inside=0
                for c in 0..<8 where field[o+corner[c]]<0 {inside|=1<<c}
                if inside==0 || inside==255 {continue}
                var sum=SIMD3<Float>(),n:Float=0
                for (a,b) in edges where inside>>a&1 != inside>>b&1 {
                    let u=field[o+corner[a]],v=field[o+corner[b]],t=u/(u-v)
                    func mix(_ bit:Int)->Float {(a&bit != 0 ? 1-t:0)+(b&bit != 0 ? t:0)}
                    sum+=SIMD3(mix(4),mix(2),mix(1));n+=1
                }
                cell[o]=Int32(at.count);block.append(Int32(q))
                at.append(low+(SIMD3(Float(i),Float(j),Float(m))+sum/n)*step)
            }}}
        }}}
        func quad(_ a:Int,_ b:Int,_ c:Int,_ d:Int,_ turn:Bool) {
            let a=cell[a],b=cell[b],c=cell[c],d=cell[d]
            guard min(a,b,c,d)>=0 else {return}
            let q=(UInt32(a),UInt32(b),UInt32(c),UInt32(d))
            if turn {index+=[q.0,q.2,q.1,q.1,q.2,q.3]}else {index+=[q.0,q.1,q.2,q.1,q.3,q.2]}
        }
        // Each edge that the skin crosses starts at a corner of a cell with a point.
        for i in 1..<nx-1 {for j in 1..<ny-1 {for m in 1..<nz-1 {
            let o=(i*ny+j)*nz+m
            if cell[o]<0 {continue}
            let v=field[o]<0
            if v != (field[o+ny*nz]<0) {quad(o-nz-1,o-nz,o-1,o,v)}
            if v != (field[o+nz]<0) {quad(o-ny*nz-1,o-1,o-ny*nz,o,v)}
            if v != (field[o+1]<0) {quad(o-ny*nz-nz,o-ny*nz,o-nz,o,v)}
        }}}
        var normal=[SIMD3<Float>](repeating:.zero,count:at.count)
        func level() {for i in normal.indices {let l=(normal[i]*normal[i]).sum().squareRoot();if l>0 {normal[i]/=l}}}
        for t in stride(from:0,to:index.count,by:3) {
            let i=Int(index[t]),j=Int(index[t+1]),k=Int(index[t+2]),u=at[j]-at[i],v=at[k]-at[i]
            let out=SIMD3(u.y*v.z-u.z*v.y,u.z*v.x-u.x*v.z,u.x*v.y-u.y*v.x)
            normal[i]+=out;normal[j]+=out;normal[k]+=out
        }
        level()
        for _ in 0..<soft {
            let old=normal
            for i in normal.indices {normal[i] = .zero}
            for t in stride(from:0,to:index.count,by:3) {
                let i=Int(index[t]),j=Int(index[t+1]),k=Int(index[t+2]),sum=old[i]+old[j]+old[k]
                normal[i]+=sum;normal[j]+=sum;normal[k]+=sum
            }
            level()
        }
        if let keep {
            var to=[Int32](repeating:-1,count:at.count),p:[SIMD3<Float>]=[],q=p,own:[Int32]=[],faces:[UInt32]=[]
            for t in stride(from:0,to:index.count,by:3) where keep((at[Int(index[t])]+at[Int(index[t+1])]+at[Int(index[t+2])])/3) {
                for k in t..<t+3 {
                    let v=Int(index[k])
                    if to[v]<0 {to[v]=Int32(p.count);p.append(at[v]);q.append(normal[v]);own.append(block[v])}
                    faces.append(UInt32(to[v]))
                }
            }
            at=p;normal=q;block=own;index=faces
        }
        // Which bones move a corner, and its colour, by how near the stretches are.
        let n=at.count,count=(parts.map(\.bone).max() ?? 0)+1,share=1024
        var tints=[SIMD3<Float>](repeating:.zero,count:n),pulled=[SIMD4<UInt8>](repeating:.zero,count:n),pulls=pulled
        tints.withUnsafeMutableBufferPointer { colours in pulled.withUnsafeMutableBufferPointer { bones in pulls.withUnsafeMutableBufferPointer { weights in
            nonisolated(unsafe) let colours=colours,bones=bones,weights=weights
            let at=at,around=around,block=block,every=parts.indices.map(Int32.init)
            DispatchQueue.concurrentPerform(iterations:(n+share-1)/share) { piece in
                var far=[Float](repeating:0,count:parts.count),own=[Float](repeating:0,count:count)
                for i in piece*share..<min(n,(piece+1)*share) {
                    let list=around[Int(block[i])].isEmpty ? every:around[Int(block[i])]
                    var least:Float=1e9,sum:Float=0,colour=SIMD3<Float>()
                    for o in list.indices {
                        let s=parts[Int(list[o])],d=s.near(at[i])
                        far[o]=s.cut ? abs(d):max(0,d)
                        if !s.cut {least=min(least,far[o])}
                    }
                    for b in 0..<count {own[b]=0}
                    for o in list.indices {
                        let s=parts[Int(list[o])],w=(s.cut ? 1.6:1)*exp((least-far[o])/(s.k*0.35+step*(s.cut ? 0.5:0.8)))
                        if w<1e-3 {continue}
                        own[s.bone]+=w;colour+=s.colour*w;sum+=w
                    }
                    colours[i]=colour/(sum>0 ? sum:1)
                    var best=SIMD3<Float>(),which=SIMD4<UInt8>(),all:Float=0
                    for k in 0..<3 {
                        var b=0
                        for q in 1..<max(1,count) where own[q]>own[b] {b=q}
                        which[k]=UInt8(b);best[k]=own[b];all+=own[b];own[b]=0
                    }
                    bones[i]=which
                    let part=all>0 ? best/all*255:SIMD3(255,0,0),y=UInt8(part.y.rounded()),z=UInt8(part.z.rounded())
                    weights[i]=SIMD4(255-y-z,y,z,0)
                }
            }
        }}}
        let first=UInt32(made.at.count)
        made.at+=at;made.normal+=normal;made.colour+=tints;made.bones+=pulled;made.weights+=pulls;made.index+=index.map { $0+first }
    }
    private static func byte(_ v:Float)->UInt8 {UInt8(max(0,min(255,(v*255).rounded())))}
    private static func root(_ c:SIMD3<Float>)->SIMD4<UInt8> {SIMD4(byte(max(0,c.x).squareRoot()),byte(max(0,c.y).squareRoot()),byte(max(0,c.z).squareRoot()),0)}
    /// Puts the painted colours on the skin, and beside it what is hard: twelve numbers for each corner, namely place, direction, colour, bone, coat and gloss.
    func dress(_ name:String,_ painted:Data,_ hard:Data,_ first:Int,_ coat:Int) {
        guard let skin=bare else {return}
        bare=nil
        var corners:[Corner]=[];corners.reserveCapacity(skin.at.count+hard.count/48)
        painted.withUnsafeBytes { raw in
            let v=raw.bindMemory(to:Float.self)
            for i in skin.at.indices {
                let p=skin.at[i],n=skin.normal[i]
                var bones=skin.bones[i]&+SIMD4(repeating:UInt8(first))
                bones.w=UInt8(coat)
                corners.append(Corner(at:(p.x,p.y,p.z),normal:(n.x,n.y,n.z),colour:Self.root(SIMD3(v[i*7+4],v[i*7+5],v[i*7+6])),bones:bones,weights:skin.weights[i]))
            }
        }
        var index=skin.index
        hard.withUnsafeBytes { raw in
            let v=raw.bindMemory(to:Float.self)
            for o in stride(from:0,to:v.count-11,by:12) {
                index.append(UInt32(corners.count))
                corners.append(Corner(at:(v[o],v[o+1],v[o+2]),normal:(v[o+3],v[o+4],v[o+5]),colour:Self.root(SIMD3(v[o+6],v[o+7],v[o+8])),bones:SIMD4(UInt8(v[o+9]),0,0,UInt8(v[o+10])),weights:SIMD4(255,0,0,Self.byte(v[o+11]))))
            }
        }
        ready[name]=(corners,index)
    }
    /// Reads what packed() in scripts/tv-biology.mjs wrote. ways holds three numbers for each mesh in the file: how many corners it has, its tissue and how clearly vessels show.
    static func flesh(_ file:Data,_ ways:Data)->StandParts.Mesh? {
        let n=file.withUnsafeBytes { Int($0.loadUnaligned(as:Int32.self)) },m=file.withUnsafeBytes { Int($0.loadUnaligned(fromByteOffset:4,as:Int32.self)) }
        let normals=file.withUnsafeBytes { $0.loadUnaligned(fromByteOffset:8,as:Int32.self) } != 0,colours=file.withUnsafeBytes { $0.loadUnaligned(fromByteOffset:12,as:Int32.self) } != 0
        guard n>0,m>0,file.count==32+9*n+(normals ? 4*n:0)+(colours ? 6*n:0)+4*m else {return nil}
        let head=file.withUnsafeBytes { raw in (0..<4).map { raw.loadUnaligned(fromByteOffset:16+$0*4,as:Float.self) } }
        var at=32
        func plane(_ count:Int,_ bytes:Int)->[Int32] {
            var out=[Int32](repeating:0,count:count),last:Int32=0
            file.withUnsafeBytes { raw in
                for i in 0..<count {
                    var v:UInt32=0
                    for b in 0..<bytes {v|=UInt32(raw[at+b*count+i])<<UInt32(b*8)}
                    last&+=Int32(bitPattern:v>>1) ^ -Int32(bitPattern:v&1)
                    out[i]=last
                }
            }
            at+=count*bytes
            return out
        }
        let x=plane(n,3),y=plane(n,3),z=plane(n,3),u=normals ? plane(n,2):[],v=normals ? plane(n,2):[],r=colours ? plane(n,2):[],g=colours ? plane(n,2):[],b=colours ? plane(n,2):[],index=plane(m,4)
        guard index.allSatisfy({ $0>=0 && $0<n }) else {return nil}
        let places=(0..<n).map { SIMD3(head[0]+Float(x[$0])*head[3],head[1]+Float(y[$0])*head[3],head[2]+Float(z[$0])*head[3]) }
        var up=[SIMD3<Float>](repeating:.zero,count:n)
        if normals {
            for i in 0..<n {
                var d=SIMD3(Float(u[i])/127-1,Float(v[i])/127-1,0)
                d.z=1-abs(d.x)-abs(d.y)
                if d.z<0 {(d.x,d.y)=((1-abs(d.y))*(d.x<0 ? -1:1),(1-abs(d.x))*(d.y<0 ? -1:1))}
                up[i]=d
            }
        }else {
            for t in stride(from:0,to:m-2,by:3) {
                let i=Int(index[t]),j=Int(index[t+1]),k=Int(index[t+2]),p=places[j]-places[i],q=places[k]-places[i]
                let out=SIMD3(p.y*q.z-p.z*q.y,p.z*q.x-p.x*q.z,p.x*q.y-p.y*q.x)
                up[i]+=out;up[j]+=out;up[k]+=out
            }
        }
        let how=ways.withUnsafeBytes { Array($0.bindMemory(to:Float.self)) }
        var corners:[Corner]=[],mesh=0,left=0
        corners.reserveCapacity(n)
        for i in 0..<n {
            while left==0,mesh*3+2<how.count {left=Int(how[mesh*3]);mesh+=1}
            left-=1
            let l=(up[i]*up[i]).sum().squareRoot(),d=l>0 ? up[i]/l:SIMD3(0,1,0),p=places[i],tissue=mesh>0 ? how[mesh*3-2]:38,vessels=mesh>0 ? how[mesh*3-1]:0
            func c(_ list:[Int32])->UInt8 {list.isEmpty ? 255:UInt8(clamping:list[i])}
            corners.append(Corner(at:(p.x,p.y,p.z),normal:(d.x,d.y,d.z),colour:SIMD4(c(r),c(g),c(b),0),bones:SIMD4(0,0,0,UInt8(tissue)),weights:SIMD4(255,0,0,byte(vessels))))
        }
        return .init(points:corners.withUnsafeBytes { Data($0) },index:index.withUnsafeBytes { Data($0) })
    }
    /// One mesh of several, which the app draws in one go.
    func meet(_ names:[String])->StandParts.Mesh {
        var corners:[Corner]=[],index:[UInt32]=[]
        for name in names {
            guard let part=ready.removeValue(forKey:name) else {continue}
            let from=UInt32(corners.count)
            corners+=part.corners;index+=part.index.map { $0+from }
        }
        return .init(points:corners.withUnsafeBytes { Data($0) },index:index.withUnsafeBytes { Data($0) })
    }
}
