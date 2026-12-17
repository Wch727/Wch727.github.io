const cw='https://www.cwfilms.jp/products/'
const cwPage=(key:string)=>cw+'article/'+key+'.html'
const still=(path:string)=>cw+'assets_c/'+path+'.jpg'
const numbers=[1,2,3,4,5,6,7,8]
const spy='https://spy-family.net/tvseries/'
const sao='https://www.swordart-online.net/'
const dragon='https://www.nailoong.com/'
interface Media {
 source:string; images:string[]; quote?:string
 song?:string; spotify?:string; youtube?:string
}
export const media:Record<string,Media>={
 'your-name':{
 source:cwPage('kiminona'),images:numbers.map(n=>still('2018/10/story_kiminnonaha0'+n+'-thumb-880xauto-'+(723+n))),
 quote:'君の、名前は？',song:'RADWIMPS · スパークル (movie ver.)',spotify:'6rOxMuxtATULp0vEaNR3RK'},
 weathering:{
 source:cwPage('tenkinoko'),images:[1,2,3,4,5,7,6,8].map((n,i)=>still('2021/06/tenki_0'+n+'-thumb-880x492-'+(1146+i))),
 quote:'ねえ、今から晴れるよ。',song:'RADWIMPS · 風たちの声',spotify:'4p9V9Fk2RiVHai9HcPBZGd'},
 'five-centimeters':{
 source:cwPage('5cm'),images:['429ca56643082d7bc806f00d3237809e6f736a6e','c5afb6b5088e0108830ad206c69a8098ec1cc362','b2722dc8c96b0d532b630186ef6d62b92537fb5b','bb047d9c572c660eda8ccc1c003b047230d8bffd','d1aa044d752179c9d126afe4a37ffe00cdd30587','2fc6214ecb5a02cc0bb0bff427fd760476faeee9','3a824e3c1b8ac32a2173375d3c9b2a8375995a91','story_5cm08'].map((key,i)=>still('2018/10/'+key+'-thumb-880xauto-'+(i===7?721:i+777))),
 quote:'ねえ、秒速5センチなんだって。',song:'山崎まさよし · One more time, One more chance',spotify:'5YRDGgdOshUPA17m7yzY7p'},
 garden:{
 source:cwPage('kotonohanoniwa'),images:numbers.map(n=>still('2018/09/kotonohanoniwa_sub0'+n+'-thumb-880xauto-'+(55+n))),
 quote:'鳴る神の　少し響みて　さし曇り　雨も降らぬか　君を留めむ',song:'秦 基博 · Rain',spotify:'7kvCO4tAUMYEYFcatpcYF4'},
 fireflies:{
 source:'https://www.hotarubi.info/gallery/index.html',images:numbers.map(n=>'https://www.hotarubi.info/gallery/img/cut_0'+n+'.jpg'),quote:'来い、蛍。やっとお前に触れられる。'},
 'spy-family':{
 source:spy+'episodes/episode1.php',images:numbers.slice(0,6).map(n=>spy+'assets/img/episodes/episode1_'+n+'.jpg'),song:'Official髭男dism · ミックスナッツ',youtube:'U_rWZK_8vUY'},
 sao:{source:sao+'aincrad/story/',images:['aincrad','fairy','phantom','calibur','mothers','alicization'].map(key=>sao+'assets/img/series/'+key+'/thumb.jpg'),song:'LiSA · crossing field',spotify:'3KmAsmLQ30FnfDixfamH7C'},
 nailoong:{source:dragon+'ipStar/Nailong/',images:['image_nailoong','brand_image','television_four','television_three','television_one','television_two','wallpaper_one','wallpaper_two'].map(key=>dragon+'_ipx/q_85/img/ipStar/'+key+'.png')}
}
