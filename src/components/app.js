import { component, useEffect, useMemo, useState } from '@pionjs/pion'
import { html } from 'lit'
import css from '../styles.css?raw';


const LIST_KEY = 'cocktail.shoppingList.v1'

const normalize = (s = '') =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

const pretty = (s = '') =>
  s
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())

function loadShopping() {
  try {
    const raw = localStorage.getItem(LIST_KEY)
    if (!raw) return new Map()
    const obj = JSON.parse(raw)
    const map = new Map()

    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object' && ('name' in v)) {
        const display = pretty(v.name || k)
        const key = normalize(display || k)
        const entry = map.get(key) || { name: display }
        map.set(key, entry)
      } else {
        const display = pretty(k)
        const key = normalize(k)
        const entry = map.get(key) || { name: display}
        map.set(key, entry)
      }
    }

    return map
  } catch {
    return new Map()
  }
}

function CocktailApp() {
  const [q, setQ] = useState('margarita')
  const [drinks, setDrinks] = useState([])
  const [loading, setLoading] = useState(false)
  const [shopping, setShopping] = useState(loadShopping)

  useEffect(() => {
    localStorage.setItem(LIST_KEY, JSON.stringify(Object.fromEntries(shopping)))
  }, [shopping])

  function toast(message, type = 'info') {
    window.dispatchEvent(new CustomEvent('app-toast', { detail: { message, type } }))
  }

  async function search() {
    if (!q.trim()) {
      toast('Type something to search.')
      return
    }
    setLoading(true)
    toast('Searching…')
    try {
      const url = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(
        q.trim()
      )}`
      const res = await fetch(url)
      const data = await res.json()
      const list = data?.drinks || []
      setDrinks(list)
      toast(list.length ? 'Here are the results.' : 'No results found.', list.length ? 'ok' : 'warn')
    } catch (err) {
      console.error(err)
      toast('Error fetching results', 'warn')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    search()
  }, [])

   function addIngredients(items) {
    const next = new Map(shopping)
    let added = 0
    for (const raw of items) {
      const cleaned = String(raw || '').trim()
      if (!cleaned) continue
      const key = normalize(cleaned)
      const entry = next.get(key) || { name: pretty(cleaned)}
      next.set(key, entry)
      added++
    }
    setShopping(next)
    if (added) toast(`Ingredients added (+${added})`, 'ok')
  }

  function removeIngredient(displayName) {
    const key = normalize(displayName)
    const next = new Map(shopping)
    next.delete(key)
    setShopping(next)
    toast(`Ingredient removed: ${displayName}`, 'warn')
  }

  function clearList() {
    setShopping(new Map())
    toast('Shopping list cleared', 'warn')
  }

  const items = useMemo(() => {
    const arr = [...shopping.values()]
      .map(({ name }) => ({ name: name || '' }))
      .filter(it => it.name)
    arr.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    return arr
  }, [shopping])

  const onAdd = e => addIngredients(e.detail.ingredients)
  const onRemove = e => removeIngredient(e.detail.name)
  const onPrint = () => window.print()

  return html`
    <style>${css}</style>
    <div class="wrap">
      <toast-stack></toast-stack>
      <header>
        <h1>🍸 Cocktail Assistant</h1>
        <p class="sub">Search cocktails, add their ingredients to a deduplicated list, and print.</p>
        <form class="search" @submit=${e => { e.preventDefault(); search() }}>
          <input .value=${q} @input=${e => setQ(e.target.value)} placeholder="Try ‘mojito’, ‘negroni’…" />
          <button class="btn" type="submit">Search</button>
        </form>
      </header>

      <main>
        <section class="panel">
          <div class="panel-head"><h2>Results</h2>${loading ? html`<span class="muted">Searching…</span>` : ''}</div>
          <div class="results">
            ${drinks.map(d => html`
              <cocktail-card
                name=${d.strDrink}
                img=${d.strDrinkThumb}
                instructions=${d.strInstructions || ''}
                ingredients=${JSON.stringify((() => {
                  const arr = []
                  for (let i = 1; i <= 15; i++) {
                    const n = (d[`strIngredient${i}`] || '').trim()
                    if (n) arr.push(n)
                  }
                  return arr
                })())}
                @add-ingredients=${onAdd}
              ></cocktail-card>
            `)}
            ${!loading && drinks.length === 0 ? html`<div class="muted">No results</div>` : ''}
          </div>
        </section>

        <aside class="panel">
          <div class="panel-head">
            <h2>Shopping List</h2>
            <div class="row">
              <button class="btn ghost" @click=${onPrint}>🖨️ Print</button>
              <button class="btn tiny" title="Clear" @click=${clearList}>🧹</button>
            </div>
          </div>
          ${items.length === 0
            ? html`<div class="empty muted">No items yet. Add from a cocktail.</div>`
            : html`<shopping-list
                items=${JSON.stringify(items)}
                @remove-ingredient=${onRemove}
              ></shopping-list>`}
        </aside>
      </main>
    </div>
  `
}

customElements.define('cocktail-app', component(CocktailApp))
