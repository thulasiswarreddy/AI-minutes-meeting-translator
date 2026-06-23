export const SUPPORTED_FORMATS = [
  'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/x-wav',
  'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/webm',
  'video/mp4', 'video/webm', 'video/ogg',
]

export const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.mp4', '.webm', '.ogg', '.opus']

let recognitionInstance = null

export function supportsSpeechRecognition() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function startLiveTranscription(onResult, onError) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    onError('Speech recognition not supported in this browser')
    return null
  }

  const recognition = new SpeechRecognition()
  recognition.continuous = true
  recognition.interimResults = true
  recognition.lang = 'en-US'

  recognition.onresult = (event) => {
    let final = ''
    let interim = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        final += event.results[i][0].transcript + ' '
      } else {
        interim += event.results[i][0].transcript
      }
    }
    onResult({ final, interim })
  }

  recognition.onerror = (event) => {
    onError(event.error)
  }

  try {
    recognition.start()
    recognitionInstance = recognition
  } catch (e) {
    onError(e.message)
    return null
  }

  return recognition
}

export function stopLiveTranscription() {
  if (recognitionInstance) {
    try {
      recognitionInstance.stop()
    } catch { /* ignore */ }
    recognitionInstance = null
  }
}
