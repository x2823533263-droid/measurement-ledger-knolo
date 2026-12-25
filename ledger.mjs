const units = new Map([
 ['m',['length',6]],['mm',['length',3]],['um',['length',0]],
 ['N',['force',3]],['mN',['force',0]],
 ['MPa',['pressure',6]],['kPa',['pressure',3]],['Pa',['pressure',0]],
 ['V',['voltage',3]],['mV',['voltage',0]]
]);
const canonical = {length:'um', force:'mN', pressure:'Pa', voltage:'mV'};
// Signed exact decimal text only, with finite length and a common fixed scale.
const precision = 9n, factor = 10n ** precision;
function parse(text, shift) {
 if (typeof text !== 'string' || !/^-?(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,9})?$/.test(text))
  throw new Error('invalid decimal (use a string, <=12 integer and <=9 fractional digits)');
 const negative = text.startsWith('-');
 const [whole, fractional=''] = text.replace(/^-/,'').split('.');
 let n = (BigInt(whole)*factor+BigInt(fractional.padEnd(Number(precision),'0')))*10n**BigInt(shift);
 return negative ? -n : n;
}
function display(n) {
 const abs = n<0n ? -n : n;
 const decimals = String(abs%factor).padStart(Number(precision),'0').replace(/0+$/,'');
 return (n<0n?'-':'')+String(abs/factor)+(decimals?'.'+decimals:'');
}
const validId = x => typeof x==='string' && x.length>0 && x.length<=128 && x.trim()===x;
function normalize(r) {
 if (!r || typeof r!=='object' || Array.isArray(r)) throw new Error('missing reading');
 if (!validId(r.measurand)||!validId(r.conditions)||r.uncertaintyKind!=='absolute-bound')
  throw new Error('missing or unsupported measurement context');
 const unit = units.get(r.unit);
 if (!unit) throw new Error('unknown unit');
 const [dimension,shift]=unit;
 const value=parse(r.value,shift),bound=parse(r.bound,shift);
 if (bound<0n) throw new Error('negative bound');
 return {dimension,value,bound,low:value-bound,high:value+bound};
}
function render(x) {
 return {unit:canonical[x.dimension],value:display(x.value),bound:display(x.bound),low:display(x.low),high:display(x.high)};
}
export function compare(a,b) {
 try {
  const x=normalize(a),y=normalize(b);
  if(x.dimension!==y.dimension) return {decision:'hold',reason:'different dimensions',rule:'ML-DIMENSION-01'};
  if(a.measurand!==b.measurand||a.conditions!==b.conditions) return {decision:'hold',reason:'different contexts',rule:'ML-CONTEXT-02'};
  return {decision:x.low>y.high?'a-above-b':y.low>x.high?'b-above-a':'indeterminate',a:render(x),b:render(y),rule:'ML-INTERVAL-03'};
 } catch(error) {
  return {decision:'hold',reason:error.message};
 }
}
