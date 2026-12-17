export function clean(input) {
  const seen = new Set()
  const rows = []
  const notes = []
  for (const raw of input) {
    const signature = JSON.stringify(raw)
    const label = raw.date+' · '+raw.service
    if (seen.has(signature)) {
      notes.push(label+' duplicate removed')
      continue
    }
    seen.add(signature)
    const row = {...raw, service:raw.service.trim().toLowerCase()}
    if (row.service !== raw.service && input.some(r =>
      r.date===row.date && r.service===row.service && r.region===row.region)) {
      notes.push(label+' conflicts with canonical row, excluded')
      continue
    }
    if (row.cost_usd < 0) {
      row.cost_usd = null
      notes.push(label+' negative cost excluded')
    }
    if (row.p95_ms == null) notes.push(label+' missing p95')
    rows.push(row)
  }
  for (const date of new Set(rows.map(r=>r.date)))
    for (const service of new Set(rows.map(r=>r.service)))
      if (!rows.some(r=>r.date===date && r.service===service))
        notes.push(date+' · '+service+' missing')
  return {rows,notes:notes.sort()}
}

export function totals(rows) {
  const sum = field => rows.reduce((n,r)=>n+r[field],0)
  const requests = sum('requests'), errors = sum('errors')
  const costs = rows.filter(r=>r.cost_usd!=null)
  const latency = rows.flatMap(r=>r.p95_ms==null?[]:[r.p95_ms])
  return {requests,errors,rate:requests?100*errors/requests:null,
    cost:costs.length?costs.reduce((n,r)=>n+Math.round(r.cost_usd*100),0)/100:null,
    peak:latency.length?Math.max(...latency):null}
}

export function change(rows, dates) {
  const n = Math.min(7, Math.floor(dates.length/2))
  if (!n) return null
  const rate = days => {
    const sample = rows.filter(r=>days.includes(r.date))
    return sample.length===n ? totals(sample).rate : null
  }
  const recent = rate(dates.slice(-n)), prior = rate(dates.slice(-2*n,-n))
  return recent==null || prior==null ? null : {recent,prior,n,delta:recent-prior}
}
