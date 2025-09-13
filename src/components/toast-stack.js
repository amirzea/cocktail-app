import { component, useEffect, useState } from '@pionjs/pion'
import { html } from 'lit'
import css from '../styles.css?raw';

function ToastStack(){
    const [toasts, setToasts] = useState([])

    useEffect(()=>{
        function onToast(e){
            const t = { id:Math.random().toString(36).slice(2), message:e.detail?.message||'', type:e.detail?.type||'info' }
            setToasts(ts => [...ts, t])
            setTimeout(()=> setToasts(ts => ts.filter(x=>x.id!==t.id)), 2600)
        }
        window.addEventListener('app-toast', onToast)
        return ()=> window.removeEventListener('app-toast', onToast)
    },[])


    const cls = (t) => t.type==='ok' ? 'ok' : t.type==='warn' ? 'warn' : 'info'


    return html`
        <style>${css}</style>
        <div class="toast-wrap">
        ${toasts.map(t => html`<div class="toast ${cls(t)}">${t.message}</div>`)}
        </div>
    `
}
customElements.define('toast-stack', component(ToastStack))