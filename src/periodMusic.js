import {language} from './i18n.js'
export function periodMusic(music,visible){
  const song=new Audio()
  song.loop=true
  song.volume=.32
  song.onpause=()=>{
    music.title='The British Grenadiers · US Army Strings'
    music.setAttribute('aria-pressed','false')
  }
  music.onclick=async()=>{
    if(!song.paused){song.pause();return}
    music.disabled=true
    try{
      // Blob playback also supports the Mac app's local URL scheme without range requests.
      if(!song.src){
        const response=await fetch('./grenadiers.mp3')
        if(!response.ok)throw Error('Music unavailable')
        song.src=URL.createObjectURL(await response.blob())
      }
      if(!visible())return
      await song.play()
      music.title=language==='de'?'Musik pausieren':'Pause music · The British Grenadiers'
      music.setAttribute('aria-pressed','true')
    }catch{
      music.title=language==='de'?'Musik nicht verfügbar · Erneut versuchen':'Music unavailable · try again'
      music.setAttribute('aria-pressed','false')
    }finally{music.disabled=false}
  }
  return ()=>{
    song.pause()
    music.setAttribute('aria-pressed','false')
  }
}
