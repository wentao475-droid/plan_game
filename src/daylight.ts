export const dayPeriods = [
  {
    label:'上午', time:'09:00', hour:9, note:'本次预约还剩两个准备时段',
    sky:['#d6e6dc','#fff0ce'], forest:['#c3d3ad','#abc89e','#91b292'], background:'#f3e3d2',
    sunlight:'#fff1df', sunStrength:2.6, sunPosition:[-3,9,5],
    ambientSky:'#fff6ea', ambientGround:'#c1a99b', ambientStrength:2.7,
    fill:'#e4eee5', fillStrength:1, lampStrength:1, bulbGlow:0.12
  },
  {
    label:'下午', time:'14:00', hour:14, note:'本次预约还剩一个准备时段',
    sky:['#efba9c','#ffe1af'], forest:['#b2b789','#969e79','#7b8a70'], background:'#e8c5aa',
    sunlight:'#ffc58c', sunStrength:2.5, sunPosition:[-7,4,3],
    ambientSky:'#ffe1bd', ambientGround:'#b59687', ambientStrength:1.75,
    fill:'#ffdfc6', fillStrength:0.8, lampStrength:4, bulbGlow:0.6
  },
  {
    label:'傍晚', time:'18:00', hour:18, note:'准备时段已用完，仍可继续会谈',
    sky:['#3e4b79','#c291a4'], forest:['#59617b','#434e68','#303d57'], background:'#576078',
    sunlight:'#9aa9df', sunStrength:0.7, sunPosition:[-5,3,-2],
    ambientSky:'#a5b2de', ambientGround:'#7e6662', ambientStrength:1.1,
    fill:'#ffd9aa', fillStrength:0.65, lampStrength:18, bulbGlow:2
  }
] as const
