import { useSimulation } from '../state/SimulationContext'

export function StatRow() {
  const { cups, revenue, people, status } = useSimulation()
  const decided = people.filter((person) => person.probs).length

  return (
    <section className="stats">
      <article>
        <p>Cups today</p>
        <strong>{cups}</strong>
        <span>counted when someone arrives</span>
      </article>
      <article className="purple">
        <p>Revenue today</p>
        <strong>{revenue.toLocaleString('en-US')} Ks</strong>
        <span>cups × your price</span>
      </article>
      <article>
        <p>Decisions</p>
        <strong>{decided}</strong>
        <span>{status.mode === 'qwen' ? 'answered by Qwen' : 'answered by the fast brain'}</span>
      </article>
    </section>
  )
}
