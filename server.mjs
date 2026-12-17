import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {clean} from './metrics.mjs'

const read = name => readFileSync(new URL(name, import.meta.url))
const data = clean(JSON.parse(read('service-usage.json')))
const routes = new Map([
  ['/', ['text/html', read('index.html')]],
  ['/metrics.mjs', ['text/javascript', read('metrics.mjs')]],
  ['/api/usage', ['application/json', JSON.stringify(data)]]
])
createServer((req,res)=>{
  const route = routes.get(req.url.split('?')[0])
  if (!route) return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type': route[0]+'; charset=utf-8'})
  res.end(route[1])
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))

