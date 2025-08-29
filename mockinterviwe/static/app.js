class HRInterviewCall {
  constructor() {
    // Core state
    this.sessionId = null;
    this.isConnected = false;
    this.isSpeaking = false;
    this.isListening = false;
    this.callStartTime = null;
    
    // Voice features - always enabled
    this.speechRecognition = null;
    this.speechSynthesis = window.speechSynthesis;
    this.currentUtterance = null;
    this.autoVoiceEnabled = true;
    
    // Media streams - always enabled
    this.candidateStream = null;
    this.audioContext = null;
    this.micAnalyser = null;
    
    // Animation frames
    this.hrAnimationFrame = null;
    this.candidateAnimationFrame = null;
    
    // DOM elements
    this.initializeElements();
    this.initializeEventListeners();
    this.initializeSpeechRecognition();
    
    // Auto-start everything
    this.initialize();
  }
  
  initializeElements() {
    // Header elements
    this.interviewStatus = document.getElementById('interviewStatus');
    this.callTime = document.getElementById('callTime');
    this.callStatusText = document.getElementById('callStatusText');
    
    // Video elements
    this.hrTile = document.getElementById('hrTile');
    this.candidateTile = document.getElementById('candidateTile');
    this.hrAvatar = document.getElementById('hrAvatar');
    this.candidateAvatar = document.getElementById('candidateAvatar');
    this.candidateVideo = document.getElementById('candidateVideo');
    this.hrVoiceWave = document.getElementById('hrVoiceWave');
    this.candidateVoiceWave = document.getElementById('candidateVoiceWave');
    this.hrMicStatus = document.getElementById('hrMicStatus');
    this.candidateMicStatus = document.getElementById('candidateMicStatus');
    
    // Control elements
    this.endCallBtn = document.getElementById('endCallBtn');
    
    // Voice listening indicator
    this.listeningIndicator = document.getElementById('listeningIndicator');
    
    // Loading overlay
    this.connectionOverlay = document.getElementById('connectionOverlay');
  }
  
  initializeEventListeners() {
    // Only end call button
    this.endCallBtn?.addEventListener('click', () => this.endCall());
    
    // Prevent accidental page leave during interview
    window.addEventListener('beforeunload', (e) => {
      if (this.isConnected) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    });
  }
  
  initializeSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported');
      this.showStatus('Voice features not supported in this browser');
      return;
    }
    
    this.speechRecognition = new SpeechRecognition();
    this.speechRecognition.continuous = false;
    this.speechRecognition.interimResults = false;
    this.speechRecognition.lang = 'en-US';
    
    this.speechRecognition.onstart = () => {
      this.isListening = true;
      this.showListeningIndicator();
      this.candidateMicStatus.classList.add('active');
      this.candidateMicStatus.classList.remove('muted');
      this.startCandidateVisualization();
    };
    
    this.speechRecognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      if (transcript) {
        this.processSpeechResult(transcript);
      }
    };
    
    this.speechRecognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.hideListeningIndicator();
      this.candidateMicStatus.classList.remove('active');
      this.candidateMicStatus.classList.add('muted');
      this.stopCandidateVisualization();
      
      // Auto-retry after a brief pause
      setTimeout(() => {
        if (this.autoVoiceEnabled && !this.isSpeaking) {
          this.startListening();
        }
      }, 2000);
    };
    
    this.speechRecognition.onend = () => {
      this.isListening = false;
      this.hideListeningIndicator();
      this.candidateMicStatus.classList.remove('active');
      this.candidateMicStatus.classList.add('muted');
      this.stopCandidateVisualization();
    };
  }
  
  async initialize() {
    this.setInterviewStatus('Connecting...');
    this.showLoading(true);
    
    try {
      // Auto-enable camera and microphone
      await this.enableMedia();
      
      // Get job details from session storage
      const jobRole = sessionStorage.getItem('jobRole');
      const jobDesc = sessionStorage.getItem('jobDesc');
      
      if (!jobRole || !jobDesc) {
        window.location.href = '/role';
        return;
      }
      
      // Start the interview
      await this.startInterview(jobRole, jobDesc);
      
    } catch (error) {
      console.error('Initialization error:', error);
      this.setInterviewStatus('Connection failed');
      this.showStatus('Failed to start interview. Please refresh and try again.');
    } finally {
      this.showLoading(false);
    }
  }
  
  async enableMedia() {
    try {
      // Auto-enable camera
      this.candidateStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      this.candidateVideo.srcObject = this.candidateStream;
      this.candidateAvatar.style.display = 'none';
      this.candidateVideo.style.display = 'block';
      
      // Initialize audio visualization
      this.initializeAudioVisualization();
      
      // Set microphone as active
      this.candidateMicStatus.classList.add('active');
      this.candidateMicStatus.classList.remove('muted');
      
    } catch (error) {
      console.error('Media access error:', error);
      // Show avatar if camera fails
      this.candidateAvatar.style.display = 'flex';
      this.candidateVideo.style.display = 'none';
      this.candidateMicStatus.classList.add('muted');
      this.candidateMicStatus.classList.remove('active');
    }
  }
  
  async initializeAudioVisualization() {
    if (!this.candidateStream) return;
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(this.candidateStream);
      this.micAnalyser = this.audioContext.createAnalyser();
      this.micAnalyser.fftSize = 256;
      source.connect(this.micAnalyser);
    } catch (error) {
      console.error('Audio visualization setup error:', error);
    }
  }
  
  async startInterview(jobRole, jobDesc) {
    try {
      const response = await fetch('/mock-interview/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_role: jobRole, job_desc: jobDesc })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      this.sessionId = data.session_id;
      this.isConnected = true;
      this.callStartTime = Date.now();
      
      this.setInterviewStatus('Interview in progress');
      this.startCallTimer();
      
      // Speak the initial prompt automatically
      await this.speakText(data.initial_prompt);
      
    } catch (error) {
      throw new Error('Failed to start interview: ' + error.message);
    }
  }
  
  async sendResponse(message) {
    if (!message || !this.sessionId) return;
    
    try {
      this.setInterviewStatus('Processing response...');
      
      const response = await fetch('/mock-interview/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: this.sessionId, message })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.done) {
        // Interview finished - present final evaluation
        this.setInterviewStatus('Interview completed');
        const final = data.final || {};
        const score = final.scores?.overall ?? 'N/A';
        const summary = final.feedback_summary || 'Summary unavailable.';
        const suggestions = Array.isArray(final.suggestions) ? final.suggestions : [];
        const suggestionsText = suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
        
        // Speak brief completion message
        await this.speakText(`Interview completed. Your overall score is ${score} out of 100.`);
        
        // Show final feedback in UI status
        this.showStatus(`Score: ${score}/100. ${summary}`);
        
        // Also alert suggestions for now (minimal UI change)
        if (suggestionsText) {
          alert(`Personalized suggestions:\n\n${suggestionsText}`);
        }
        
        // Stop listening further
        this.cleanup();

        // Redirect to server-rendered report page using sessionId
        if (this.sessionId) {
          setTimeout(() => {
            window.location.href = `/mock-interview/report/${this.sessionId}`;
          }, 800);
        }
        return;
      }
      
      this.setInterviewStatus('Interview in progress');
      
      // Speak the AI response automatically
      await this.speakText(data.reply);
      
    } catch (error) {
      console.error('Send response error:', error);
      this.setInterviewStatus('Connection error');
      
      // Auto-retry connection
      setTimeout(() => {
        this.setInterviewStatus('Interview in progress');
        if (this.autoVoiceEnabled && !this.isSpeaking) {
          this.startListening();
        }
      }, 3000);
    }
  }
  
  async speakText(text) {
    if (!text) return;
    
    // Cancel any ongoing speech
    this.speechSynthesis.cancel();
    
    this.currentUtterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance.rate = 1.0;
    this.currentUtterance.pitch = 1.0;
    this.currentUtterance.volume = 1.0;
    
    // Use a professional female voice if available
    const voices = this.speechSynthesis.getVoices();
    const professionalVoice = voices.find(voice => 
      voice.name.includes('Female') || 
      voice.name.includes('Samantha') ||
      voice.name.includes('Karen') ||
      voice.gender === 'female'
    );
    if (professionalVoice) {
      this.currentUtterance.voice = professionalVoice;
    }
    
    this.currentUtterance.onstart = () => {
      this.isSpeaking = true;
      this.hrTile.classList.add('speaking');
      this.hrMicStatus.classList.add('active');
      this.startHRVisualization();
      this.showStatus('HR is speaking...');
    };
    
    this.currentUtterance.onend = () => {
      this.isSpeaking = false;
      this.hrTile.classList.remove('speaking');
      this.hrMicStatus.classList.remove('active');
      this.stopHRVisualization();
      
      // Auto-start listening after HR finishes speaking
      setTimeout(() => {
        if (this.autoVoiceEnabled && this.isConnected) {
          this.startListening();
        }
      }, 1000);
    };
    
    this.currentUtterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      this.isSpeaking = false;
      this.hrTile.classList.remove('speaking');
      this.hrMicStatus.classList.remove('active');
      this.stopHRVisualization();
      
      // Auto-start listening even if speech fails
      setTimeout(() => {
        if (this.autoVoiceEnabled && this.isConnected) {
          this.startListening();
        }
      }, 1000);
    };
    
    this.speechSynthesis.speak(this.currentUtterance);
  }
  
  startListening() {
    if (!this.speechRecognition || this.isListening || this.isSpeaking) return;
    
    try {
      this.showStatus('Your turn to speak...');
      this.speechRecognition.start();
    } catch (error) {
      console.error('Speech recognition start error:', error);
      setTimeout(() => this.startListening(), 1000);
    }
  }
  
  processSpeechResult(transcript) {
    if (!transcript) return;
    
    this.showStatus(`You said: "${transcript}"`);
    
    // Send the response automatically
    setTimeout(() => {
      this.sendResponse(transcript);
    }, 500);
  }
  
  // Voice visualizations
  startHRVisualization() {
    if (!this.hrVoiceWave) return;
    
    const canvas = this.hrVoiceWave;
    const ctx = canvas.getContext('2d');
    let startTime = Date.now();
    
    const draw = () => {
      this.hrAnimationFrame = requestAnimationFrame(draw);
      
      const elapsed = Date.now() - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barCount = 40;
      const barWidth = canvas.width / barCount - 2;
      
      for (let i = 0; i < barCount; i++) {
        const height = (Math.sin((elapsed + i * 100) / 300) + 1) * 0.5 * canvas.height;
        const x = i * (barWidth + 2);
        const y = canvas.height - height;
        
        const opacity = 0.7 + 0.3 * Math.sin((elapsed + i * 50) / 200);
        ctx.fillStyle = `rgba(126, 211, 33, ${opacity})`;
        ctx.fillRect(x, y, barWidth, height);
      }
    };
    
    draw();
  }
  
  stopHRVisualization() {
    if (this.hrAnimationFrame) {
      cancelAnimationFrame(this.hrAnimationFrame);
      this.hrAnimationFrame = null;
    }
    
    if (this.hrVoiceWave) {
      const ctx = this.hrVoiceWave.getContext('2d');
      ctx.clearRect(0, 0, this.hrVoiceWave.width, this.hrVoiceWave.height);
    }
  }
  
  startCandidateVisualization() {
    if (!this.micAnalyser || !this.candidateVoiceWave) return;
    
    const canvas = this.candidateVoiceWave;
    const ctx = canvas.getContext('2d');
    const bufferLength = this.micAnalyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      this.candidateAnimationFrame = requestAnimationFrame(draw);
      
      this.micAnalyser.getByteFrequencyData(dataArray);
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;
        
        const hue = 200 + i * 2;
        ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        
        x += barWidth + 1;
      }
    };
    
    draw();
  }
  
  stopCandidateVisualization() {
    if (this.candidateAnimationFrame) {
      cancelAnimationFrame(this.candidateAnimationFrame);
      this.candidateAnimationFrame = null;
    }
    
    if (this.candidateVoiceWave) {
      const ctx = this.candidateVoiceWave.getContext('2d');
      ctx.clearRect(0, 0, this.candidateVoiceWave.width, this.candidateVoiceWave.height);
    }
  }
  
  // UI State Management
  showListeningIndicator() {
    if (this.listeningIndicator) {
      this.listeningIndicator.classList.add('active');
    }
  }
  
  hideListeningIndicator() {
    if (this.listeningIndicator) {
      this.listeningIndicator.classList.remove('active');
    }
  }
  
  setInterviewStatus(status) {
    if (this.interviewStatus) {
      this.interviewStatus.textContent = status;
    }
  }
  
  showStatus(status) {
    if (this.callStatusText) {
      this.callStatusText.textContent = status;
    }
  }
  
  startCallTimer() {
    if (!this.callTime) return;
    
    const updateTimer = () => {
      if (!this.callStartTime) return;
      
      const elapsed = Date.now() - this.callStartTime;
      const minutes = Math.floor(elapsed / 60000);
      const seconds = Math.floor((elapsed % 60000) / 1000);
      
      this.callTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };
    
    updateTimer();
    setInterval(updateTimer, 1000);
  }
  
  showLoading(show) {
    if (this.connectionOverlay) {
      this.connectionOverlay.classList.toggle('hidden', !show);
    }
  }
  
  endCall() {
    if (confirm('Are you sure you want to end the interview?')) {
      this.cleanup();
      window.location.href = '/role';
    }
  }
  
  cleanup() {
    // Stop all media streams
    if (this.candidateStream) {
      this.candidateStream.getTracks().forEach(track => track.stop());
    }
    
    // Cancel speech
    this.speechSynthesis.cancel();
    
    // Stop speech recognition
    if (this.speechRecognition && this.isListening) {
      this.speechRecognition.stop();
    }
    
    // Stop animations
    this.stopHRVisualization();
    this.stopCandidateVisualization();
    
    // Close audio context
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
    
    this.isConnected = false;
    this.autoVoiceEnabled = false;
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Wait for voices to load
  if (speechSynthesis.getVoices().length === 0) {
    speechSynthesis.addEventListener('voiceschanged', () => {
      window.hrCall = new HRInterviewCall();
    }, { once: true });
  } else {
    window.hrCall = new HRInterviewCall();
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (window.hrCall) {
    window.hrCall.cleanup();
  }
});