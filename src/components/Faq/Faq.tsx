import appStyles from '../../App.module.css'
import styles from './Faq.module.css'
import shared from '../../shared.module.css'
import { whatsappLink, WHATSAPP_MESSAGE_FAQ } from '../../data/contact'
import { trackWhatsAppClick } from '../../lib/analytics'

/**
 * Objection handling for the doubts that otherwise stall a WhatsApp message:
 * what a session is, whether it is religious, whether it works remotely, what
 * it includes, how to book and what it costs. The answers reuse only facts the
 * site already publishes (assessment included, in person + remote); prices and
 * durations are deliberately left to the WhatsApp conversation instead of being
 * invented here.
 */
interface FaqItem {
  question: string
  answer: string
}

const FAQS: readonly FaqItem[] = [
  {
    question: '¿Qué es una limpieza energética?',
    answer:
      'Es un acompañamiento para liberar la pesadez y la mala energía. La sesión apunta a que vuelvas a sentirte en calma y con la cabeza más clara.',
  },
  {
    question: '¿Necesito creer en algo para que funcione?',
    answer:
      'No. No es una práctica religiosa ni hace falta creer en nada en particular. Solo necesitás ganas de mirar lo que te pasa y acompañarte en el proceso.',
  },
  {
    question: '¿Se puede hacer a distancia?',
    answer:
      'Sí. Las sesiones son presenciales en San Rafael, Mendoza, y también a distancia por WhatsApp, con el mismo acompañamiento.',
  },
  {
    question: '¿Qué incluye una sesión?',
    answer:
      'Cada proceso se arma según lo que necesitás. La evaluación energética viene incluida en el valor de la sesión, y al escribirte te cuento cómo sería en tu caso.',
  },
  {
    question: '¿Cómo agendo?',
    answer:
      'Escribime por WhatsApp y contame qué te está pasando. Coordinamos día y modalidad, y empezamos por la evaluación energética. No hace falta tener todo claro para dar el primer paso.',
  },
  {
    question: '¿Cuánto cuesta?',
    answer:
      'Cada sesión se cotiza según lo que necesitás, porque no todos los procesos son iguales. Escribime y te cuento sin compromiso.',
  },
]

export default function Faq() {
  return (
    <section className={`${appStyles.section} ${styles.faq}`} id="preguntas">
      <div className={appStyles.container}>
        <h2>Preguntas frecuentes</h2>
        <dl className={styles.list}>
          {FAQS.map((item) => (
            <div key={item.question} className={styles.item}>
              <dt className={styles.question}>{item.question}</dt>
              <dd className={styles.answer}>{item.answer}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.ctaArea}>
          <p className={styles.ctaLine}>¿Te quedó otra duda? Escribime sin compromiso.</p>
          <a
            href={whatsappLink(WHATSAPP_MESSAGE_FAQ)}
            target="_blank"
            rel="noopener noreferrer"
            className={shared.btnPrimary}
            onClick={() => trackWhatsAppClick('faq')}
          >
            Escribir por WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
