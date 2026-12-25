import test from 'node:test';
import assert from 'node:assert/strict';
import {compare} from './ledger.mjs';
const reading=(overrides={})=>({measurand:'sample',conditions:'controlled',uncertaintyKind:'absolute-bound',unit:'kPa',value:'2.3',bound:'0.05',...overrides});
test('exact unit normalization and separated bounds',()=>{
 const r=compare(reading(),reading({unit:'Pa',value:'2200',bound:'20'}));
 assert.equal(r.decision,'a-above-b'); assert.deepEqual(r.a,{unit:'Pa',value:'2300',bound:'50',low:'2250',high:'2350'});
});
test('reverse direction',()=>assert.equal(compare(reading({value:'1'}),reading()).decision,'b-above-a'));
test('touching intervals',()=>assert.equal(compare(reading({value:'1',bound:'0.1'}),reading({value:'1.2',bound:'0.1'})).decision,'indeterminate'));
test('nominal ranking is not interval ranking',()=>assert.equal(compare(reading({value:'1'}),reading({value:'1.04'})).decision,'indeterminate'));
test('overlapping or identical zero bounds are indeterminate',()=>assert.equal(compare(reading({bound:'0'}),reading({bound:'0'})).decision,'indeterminate'));
test('negative values and fractional units',()=>assert.equal(compare(reading({unit:'mV',value:'-0.000000001',bound:'0'}),reading({unit:'V',value:'0',bound:'0'})).decision,'b-above-a'));
for (const [label,override] of Object.entries({
 'incompatible dimension':{unit:'m'},'unknown unit':{unit:'psi'},'context mismatch':{conditions:'other'},
 'measurand mismatch':{measurand:'other'},'missing context':{conditions:''},'undefined uncertainty':{uncertaintyKind:undefined},
 'statistical uncertainty':{uncertaintyKind:'standard-deviation'},'negative bound':{bound:'-1'},
 'number instead of decimal string':{value:2.3},'scientific notation':{value:'1e3'},'nonfinite':{value:'Infinity'},
 'leading whitespace':{value:' 1'},'too many decimals':{value:'1.0000000001'},'oversized integer':{value:'9999999999999'}
})) test(label,()=>assert.equal(compare(reading(),reading(override)).decision,'hold'));
test('exact symmetric ordering over 1000 integer interval cases',()=>{
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++)for(let u=0;u<10;u++){
  const a=reading({value:String(i),bound:String(u)}), b=reading({value:String(j),bound:'1'});
  const expected=i-u>j+1?'a-above-b':j-1>i+u?'b-above-a':'indeterminate';
  assert.equal(compare(a,b).decision,expected);
 }
});
