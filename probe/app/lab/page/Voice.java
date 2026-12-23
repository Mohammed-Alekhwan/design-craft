package lab.page;
import android.media.AudioFormat; import android.speech.tts.*; import android.util.Log;
/** A voice that writes down what it is asked to say. The sound itself is a tenth of a second of silence. */
public class Voice extends TextToSpeechService {
  @Override protected int onIsLanguageAvailable(String l, String c, String v) { return TextToSpeech.LANG_COUNTRY_AVAILABLE; }
  @Override protected String[] onGetLanguage() { return new String[] {"eng", "USA", ""}; }
  @Override protected int onLoadLanguage(String l, String c, String v) { return TextToSpeech.LANG_COUNTRY_AVAILABLE; }
  @Override protected void onStop() {}
  @Override protected void onSynthesizeText(SynthesisRequest r, SynthesisCallback cb) {
    Log.i("LABSAY", String.valueOf(r.getCharSequenceText()).replace('\n', ' ')); cb.start(16000, AudioFormat.ENCODING_PCM_16BIT, 1); byte[] b = new byte[3200]; cb.audioAvailable(b, 0, b.length); cb.done();
  }
}
