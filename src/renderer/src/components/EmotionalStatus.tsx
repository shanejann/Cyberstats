import { FaceIcon } from './icons'
import { Typed } from './Typed'
import { moodFace, moodPhrase, moodTone } from '../lib/mood'

export function EmotionalStatus({ score, readOnly }: { score: number; readOnly: boolean }): React.JSX.Element {
  return (
    <section className="section emotional">
      <h2 className="section-title">
        <Typed text="EMOTIONAL STATUS" animate={!readOnly} />
      </h2>
      <div className={`emotion tone-${moodTone(score)}`}>
        <FaceIcon face={moodFace(score)} className="emotion-icon" />
        <Typed className="emotion-text" text={moodPhrase(score)} animate={!readOnly} speed={34} />
      </div>
    </section>
  )
}
