import { component } from '@pionjs/pion'
import { html } from 'lit'
import css from '../styles.css?raw';

function ShoppingList({ items='[]' }){
    let list=[]; try{ list = JSON.parse(items) }catch{}
    const remove = (name) => this.dispatchEvent(new CustomEvent('remove-ingredient', { bubbles:true, composed:true, detail:{ name } }))
    
    return html`
        <style>${css}</style>
        <ul class="list">
            ${list.map(({name, count}) => html`
            <li>
                <span class="name">🛍️ ${name}</span>
                <span class="row">
                <span class="qty">${count>1 ? `×${count}`: ''}</span>
                <button class="icon" title="Remove" @click=${()=>remove(name)}>✖️</button>
                </span>
            </li>
        `)}
        </ul>
    `
}
ShoppingList.observedAttributes = ['items']
customElements.define('shopping-list', component(ShoppingList))