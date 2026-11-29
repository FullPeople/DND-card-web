import {useContext,useRef,useState,type InputHTMLAttributes} from 'react';
import {flushSync} from 'react-dom';
import {ValueTraceContext,traceForInput} from './ValueTrace';
import {numericExpression} from '../core/numericExpression';
import {useVerifiedValueFeedback} from './InteractionFeedback';
export function NumberInput({value,displayValue,onChange,onBlur,arithmetic=false,...props}:InputHTMLAttributes<HTMLInputElement>&{arithmetic?:boolean;displayValue?:number}){
 const context=useContext(ValueTraceContext);
 const feedback=useVerifiedValueFeedback(Number(value),String(props['aria-label']||'数值'));
 // Derived totals are presentation only. Focus, edits and trace inputs always
 // use the stored value, so a displayed bonus can never become a new base.
 const display=displayValue??value;
 const [draft,setDraft]=useState(String(display??'')),[focused,setFocused]=useState(false);
 const traceOwnsFocus=useRef(false);
 const trace=(input:HTMLInputElement)=>{
  if(!context)return;
  const model=traceForInput(context,String(props['aria-label']||''),Number(value),n=>{input.value=String(n);onChange?.({target:input,currentTarget:input} as any);});
  return model&&props.readOnly?{...model,change:undefined}:model;
 };
 return <input {...props} onPointerDown={event=>{
  props.onPointerDown?.(event);if(event.defaultPrevented||event.button!==0)return;
  const model=trace(event.currentTarget);if(!model)return;
  // Take over before the browser focuses/selects the displayed total. The first
  // editable field painted is the overlay's stored base, already selected.
  event.preventDefault();flushSync(()=>context!.open(event.currentTarget,model));
 }} onClick={event=>{props.onClick?.(event);if(event.defaultPrevented)return;const model=trace(event.currentTarget);if(model){traceOwnsFocus.current=true;context!.open(event.currentTarget,model);}}} type={arithmetic?'text':'number'} inputMode={arithmetic?'text':props.inputMode} title={props.title||(arithmetic?'支持 + - * / 和括号；-5 扣除 5，=20 设为 20。':undefined)} value={focused?draft:String(display??'')} onFocus={event=>{
  traceOwnsFocus.current=false;
  if(!props.readOnly){
   // Keyboard/programmatic focus has no pointerdown. Replace the DOM value in
   // this event before native selection, then mount/focus the trace before paint.
   const stored=String(value??'');setDraft(stored);if(displayValue!==undefined)event.currentTarget.value=stored;
   setFocused(true);const model=displayValue!==undefined?trace(event.currentTarget):undefined;if(model){traceOwnsFocus.current=true;context!.open(event.currentTarget,model);}
  }
  props.onFocus?.(event);
 }} onChange={e=>{if(props.readOnly||props.disabled)return;e.currentTarget.setCustomValidity('');setDraft(e.target.value);}} onBlur={e=>{setFocused(false);
  // The trace is the editor after focus handoff. In particular, refocusing the
  // covered anchor must not overwrite a just-committed trace with its old base.
  if(props.readOnly||traceOwnsFocus.current){traceOwnsFocus.current=false;setDraft(String(display??''));onBlur?.(e);return;}
  let next=Number(e.currentTarget.value);if(arithmetic&&e.currentTarget.value.trim())try{next=Math.floor(numericExpression(e.currentTarget.value,Number(value)||0).value);e.currentTarget.value=String(next);}catch(error){e.currentTarget.setCustomValidity(String(error instanceof Error?error.message:error));e.currentTarget.reportValidity();setDraft(String(value??''));onBlur?.(e);return;}if(e.currentTarget.value.trim()!==''&&Number.isFinite(next)){if(next!==Number(value)){feedback.stage(e.currentTarget,Number(value),next);onChange?.(e);}setDraft(String(next));}else setDraft(String(value??''));onBlur?.(e);}} onKeyDown={e=>{props.onKeyDown?.(e);if(e.defaultPrevented||e.nativeEvent.isComposing||e.nativeEvent.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}if(e.key==='Escape'){e.preventDefault();feedback.cancel();e.currentTarget.value=String(value??'');setDraft(String(value??''));e.currentTarget.setCustomValidity('');e.currentTarget.blur();}}}/>;
}
