import { component } from '@pionjs/pion'
import { html } from 'lit'
import css from '../styles.css?raw';


function CocktailCard({ name='', img='', instructions='', ingredients='[]' }){
    const onAdd = () => {
    let list=[]; try{ list = JSON.parse(ingredients) }catch{}
    this.dispatchEvent(new CustomEvent('add-ingredients', { bubbles:true, composed:true, detail:{ ingredients:list } }))
}
return html`
    <style>${css}</style>
    <article class="card">
        <img class="thumb" src=${img} alt=${name} />
        <div class="meta">
            <div class="title">${name}</div>
            <div class="desc">${instructions}</div>
            </div>
            <div class="actions">
            <button class="btn icon" title="Add ingredients" @click=${onAdd}>➕</button>
        </div>
    </article>
`
}
CocktailCard.observedAttributes = ['name','img','instructions','ingredients']
customElements.define('cocktail-card', component(CocktailCard))