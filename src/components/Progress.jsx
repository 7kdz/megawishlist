import { motion } from 'motion/react'

export default function Progress({ pct, className = 'h-1.5', track = 'bg-black/[0.07]' }) {
  return (
    <div className={`${className} w-full overflow-hidden rounded-full ${track}`}>
      <motion.div
        className="h-full rounded-full bg-(--accent)"
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(pct, 1.5)}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
