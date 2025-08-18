// Interview Interface JavaScript
class InterviewInterface {
    constructor() {
        this.currentQuestionIndex = 0;
        this.questions = [];
        this.answers = [];
        this.scores = [];
        this.interviewStartTime = null;
        this.answerStartTime = null;
        this.mainTimer = null;
        this.answerTimer = null;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.isRecording = false;
        this.isVideoEnabled = false;
        this.isMuted = false;
        this.notes = '';
        this.interviewData = null;
        
        this.initializeInterface();
        this.setupEventListeners();
    }

    async initializeInterface() {
        // Get interview data from URL parameters or localStorage
        await this.loadInterviewData();
        
        // Check AI API status
        await this.checkAIStatus();
        
        // Initialize timers
        this.startMainTimer();
        
        // Update display
        this.updateQuestionDisplay();
        this.updateProgress();
        
        // Hide loading overlay
        this.hideLoadingOverlay();
    }

    async checkAIStatus() {
        try {
            const response = await fetch('/interview/api-status');
            if (response.ok) {
                const status = await response.json();
                this.updateAIStatus(status);
            }
        } catch (error) {
            console.error('Error checking AI status:', error);
            this.updateAIStatus({ status: 'error', message: 'Unable to check AI status' });
        }
    }

    updateAIStatus(status) {
        const aiStatus = document.getElementById('aiStatus');
        const aiStatusText = document.getElementById('aiStatusText');
        
        if (!aiStatus || !aiStatusText) return;
        
        // Remove existing classes
        aiStatus.className = 'ai-status';
        
        switch (status.status) {
            case 'healthy':
                aiStatus.classList.add('healthy');
                aiStatusText.textContent = 'AI Available';
                break;
            case 'quota_exceeded':
                aiStatus.classList.add('fallback');
                aiStatusText.textContent = 'Using Fallback';
                this.addChatMessage('system', 'AI quota exceeded. Using intelligent fallback evaluation system.');
                break;
            case 'auth_error':
                aiStatus.classList.add('error');
                aiStatusText.textContent = 'AI Error';
                this.addChatMessage('system', 'AI authentication error. Using fallback evaluation system.');
                break;
            default:
                aiStatus.classList.add('fallback');
                aiStatusText.textContent = 'Fallback Mode';
                this.addChatMessage('system', 'Using intelligent fallback evaluation system.');
                break;
        }
    }

    async loadInterviewData() {
        // Try to get data from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const interviewId = urlParams.get('id');
        const interviewType = urlParams.get('type');
        const questionCount = urlParams.get('count');
        
        if (interviewId) {
            // Load from localStorage
            const savedData = localStorage.getItem(`interview_${interviewId}`);
            if (savedData) {
                this.interviewData = JSON.parse(savedData);
                
                // If we don't have questions yet, fetch them from the backend
                if (!this.interviewData.questions || this.interviewData.questions.length === 0) {
                    await this.fetchInterviewQuestions();
                } else {
                    this.questions = this.interviewData.questions;
                }
                
                this.currentQuestionIndex = this.interviewData.currentQuestionIndex || 0;
                this.answers = this.interviewData.answers || [];
                this.scores = this.interviewData.scores || [];
                
                // Update display
                this.updateInterviewInfo();
            }
        }
        
        // If no data, show setup form
        if (!this.questions.length) {
            this.showSetupForm();
        }
    }

    async fetchInterviewQuestions() {
        try {
            // Get the job description from the stored data
            const jobDescription = this.interviewData?.jobDescription;
            const interviewType = this.interviewData?.interviewType || 'general';
            const questionCount = this.interviewData?.questionCount || 6;
            
            if (!jobDescription) {
                throw new Error('No job description available');
            }
            
            // Fetch questions from backend
            const response = await fetch('/interview/generate-questions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    job_description: jobDescription,
                    interview_type: interviewType,
                    question_count: questionCount
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch interview questions');
            }
            
            const data = await response.json();
            
            if (data.success && data.questions) {
                this.questions = data.questions;
                
                // Update the stored data
                this.interviewData.questions = this.questions;
                localStorage.setItem(`interview_${this.interviewData.id}`, JSON.stringify(this.interviewData));
                
                // Update display
                this.updateQuestionDisplay();
                this.updateProgress();
            } else {
                throw new Error('Invalid response format');
            }
            
        } catch (error) {
            console.error('Error fetching interview questions:', error);
            this.addChatMessage('system', 'Error loading interview questions. Please refresh the page.');
        }
    }

    showSetupForm() {
        // Redirect to home page for interview setup
        window.location.href = '/';
    }

    setupEventListeners() {
        // Chat input
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendChatMessage();
                }
            });
        }

        // Notes auto-save
        const notesInput = document.getElementById('notesInput');
        if (notesInput) {
            notesInput.addEventListener('input', (e) => {
                this.notes = e.target.value;
                this.autoSaveNotes();
            });
        }

        // Fullscreen toggle
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F11') {
                e.preventDefault();
                this.toggleFullscreen();
            }
        });
    }

    // Timer Functions
    startMainTimer() {
        this.interviewStartTime = Date.now();
        this.mainTimer = setInterval(() => {
            this.updateMainTimer();
        }, 1000);
    }

    updateMainTimer() {
        const elapsed = Date.now() - this.interviewStartTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const timerElement = document.getElementById('mainTimer');
        if (timerElement) {
            timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    startAnswerTimer() {
        this.answerStartTime = Date.now();
        this.answerTimer = setInterval(() => {
            this.updateAnswerTimer();
        }, 1000);
    }

    updateAnswerTimer() {
        const elapsed = Date.now() - this.answerStartTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const timerElement = document.getElementById('answerTimer');
        if (timerElement) {
            timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    stopAnswerTimer() {
        if (this.answerTimer) {
            clearInterval(this.answerTimer);
            this.answerTimer = null;
        }
    }

    // Question Navigation
    updateQuestionDisplay() {
        if (this.questions.length === 0) return;
        
        const questionText = document.getElementById('currentQuestionText');
        const questionCounter = document.getElementById('questionCounter');
        
        if (questionText) {
            questionText.textContent = this.questions[this.currentQuestionIndex];
        }
        
        if (questionCounter) {
            questionCounter.textContent = `Question ${this.currentQuestionIndex + 1} of ${this.questions.length}`;
        }
        
        this.updateNavigationButtons();
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentQuestionIndex === 0;
        }
        
        if (nextBtn) {
            nextBtn.disabled = this.currentQuestionIndex === this.questions.length - 1;
        }
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.updateQuestionDisplay();
            this.updateProgress();
        }
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.updateQuestionDisplay();
            this.updateProgress();
        }
    }

    // Progress Functions
    updateProgress() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (progressFill && progressText) {
            const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${Math.round(progress)}% Complete`;
        }
    }

    // Answer Recording Functions
    async startAnswer() {
        if (this.isRecording) return;
        
        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Start recording
            this.startAudioRecording(stream);
            
            // Show recording UI
            this.showRecordingUI();
            
            // Start answer timer
            this.startAnswerTimer();
            
            // Add system message
            this.addChatMessage('system', 'Recording started. Speak your answer now.');
            
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Unable to access microphone. Please check permissions and try again.');
        }
    }

    startAudioRecording(stream) {
        this.mediaRecorder = new MediaRecorder(stream);
        this.audioChunks = [];
        this.isRecording = true;
        
        this.mediaRecorder.ondataavailable = (event) => {
            this.audioChunks.push(event.data);
        };
        
        this.mediaRecorder.onstop = () => {
            this.processRecording();
        };
        
        this.mediaRecorder.start();
    }

    stopAnswer() {
        if (!this.isRecording) return;
        
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }
        
        this.isRecording = false;
        this.hideRecordingUI();
        this.stopAnswerTimer();
        
        // Add system message
        this.addChatMessage('system', 'Recording stopped. Processing your answer...');
    }

    processRecording() {
        if (this.audioChunks.length === 0) return;
        
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Store the recording
        this.answers[this.currentQuestionIndex] = {
            audioUrl: audioUrl,
            duration: this.answerStartTime ? Date.now() - this.answerStartTime : 0,
            timestamp: new Date().toISOString()
        };
        
        // Evaluate the answer
        this.evaluateAnswer();
        
        // Clean up
        this.audioChunks = [];
    }

    async evaluateAnswer() {
        const currentQuestion = this.questions[this.currentQuestionIndex];
        const currentAnswer = this.answers[this.currentQuestionIndex];
        
        if (!currentAnswer || !currentAnswer.audioUrl) return;
        
        try {
            // Convert audio to text (simplified - in real app, use speech-to-text API)
            const answerText = await this.audioToText(currentAnswer.audioUrl);
            
            // Send to backend for evaluation
            const response = await fetch('/interview/evaluate-answer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    question: currentQuestion,
                    answer: answerText,
                    job_description: this.interviewData?.jobDescription || 'General interview'
                })
            });
            
            if (response.ok) {
                const evaluation = await response.json();
                
                // Store score
                this.scores[this.currentQuestionIndex] = evaluation.score;
                
                // Add feedback to chat
                this.addChatMessage('system', `Answer evaluated: ${evaluation.score}/10`);
                this.addChatMessage('system', `Feedback: ${evaluation.feedback}`);
                
                // Check if using fallback system
                if (evaluation.fallback_used) {
                    this.addChatMessage('system', 'Note: Using fallback evaluation system (AI quota exceeded)');
                }
                
                // Update feedback tab
                this.updateFeedbackTab();
                
            } else {
                throw new Error('Failed to evaluate answer');
            }
            
        } catch (error) {
            console.error('Error evaluating answer:', error);
            this.addChatMessage('system', 'Error evaluating answer. Using fallback evaluation...');
            
            // Use fallback evaluation
            this.useFallbackEvaluation(currentQuestion, answerText);
        }
    }

    useFallbackEvaluation(question, answerText) {
        // Simple fallback evaluation logic
        const answerLength = answerText.length;
        let score = 5; // Base score
        
        if (answerLength < 50) score = 3;
        else if (answerLength < 100) score = 4;
        else if (answerLength < 200) score = 6;
        else if (answerLength < 300) score = 7;
        else score = 8;
        
        // Bonus for good indicators
        if (answerText.toLowerCase().includes('example')) score = Math.min(10, score + 1);
        if (answerText.toLowerCase().includes('experience')) score = Math.min(10, score + 1);
        
        this.scores[this.currentQuestionIndex] = score;
        
        const feedback = this.getFallbackFeedback(score, answerLength);
        this.addChatMessage('system', `Fallback evaluation: ${score}/10`);
        this.addChatMessage('system', `Feedback: ${feedback}`);
        
        this.updateFeedbackTab();
    }

    getFallbackFeedback(score, length) {
        if (score >= 8) return "Excellent answer with good detail and examples!";
        if (score >= 6) return "Good answer with reasonable detail. Consider adding more examples.";
        if (score >= 4) return "Fair answer. Try to provide more specific examples and details.";
        return "Brief answer. Expand with more details and examples from your experience.";
    }

    async audioToText(audioUrl) {
        // This is a placeholder - in a real application, you would:
        // 1. Send the audio to a speech-to-text service (Google Speech-to-Text, Azure, etc.)
        // 2. Get the transcribed text back
        // 3. Return the text for evaluation
        
        // For now, return a placeholder
        return "This is a placeholder for the transcribed answer. In a real application, this would be the actual transcribed text from the audio recording.";
    }

    skipQuestion() {
        this.answers[this.currentQuestionIndex] = {
            skipped: true,
            timestamp: new Date().toISOString()
        };
        
        this.scores[this.currentQuestionIndex] = 0;
        
        this.addChatMessage('system', 'Question skipped.');
        this.hideRecordingUI();
        this.stopAnswerTimer();
        
        // Move to next question if available
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.nextQuestion();
        }
    }

    // UI Functions
    showRecordingUI() {
        const answerSection = document.getElementById('answerSection');
        const recordingIndicator = document.getElementById('recordingIndicator');
        
        if (answerSection) answerSection.style.display = 'block';
        if (recordingIndicator) recordingIndicator.style.display = 'flex';
        
        // Update button states
        const startBtn = document.getElementById('startAnswerBtn');
        if (startBtn) startBtn.style.display = 'none';
    }

    hideRecordingUI() {
        const answerSection = document.getElementById('answerSection');
        const recordingIndicator = document.getElementById('recordingIndicator');
        
        if (answerSection) answerSection.style.display = 'none';
        if (recordingIndicator) recordingIndicator.style.display = 'none';
        
        // Update button states
        const startBtn = document.getElementById('startAnswerBtn');
        if (startBtn) startBtn.style.display = 'inline-flex';
    }

    showLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.style.display = 'flex';
    }

    hideLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.style.display = 'none';
    }

    // Video Functions
    async toggleVideo() {
        try {
            if (!this.isVideoEnabled) {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                const videoElement = document.getElementById('userVideo');
                const placeholder = document.getElementById('videoPlaceholder');
                
                if (videoElement && placeholder) {
                    videoElement.srcObject = stream;
                    videoElement.style.display = 'block';
                    placeholder.style.display = 'none';
                    this.isVideoEnabled = true;
                    
                    // Update button
                    const videoBtn = document.getElementById('videoBtn');
                    if (videoBtn) {
                        videoBtn.innerHTML = '<i class="fas fa-video-slash"></i>';
                        videoBtn.classList.remove('btn-secondary');
                        videoBtn.classList.add('btn-danger');
                    }
                }
            } else {
                // Stop video
                const videoElement = document.getElementById('userVideo');
                if (videoElement && videoElement.srcObject) {
                    const tracks = videoElement.srcObject.getTracks();
                    tracks.forEach(track => track.stop());
                    videoElement.style.display = 'none';
                    
                    const placeholder = document.getElementById('videoPlaceholder');
                    if (placeholder) placeholder.style.display = 'flex';
                    
                    this.isVideoEnabled = false;
                    
                    // Update button
                    const videoBtn = document.getElementById('videoBtn');
                    if (videoBtn) {
                        videoBtn.innerHTML = '<i class="fas fa-video"></i>';
                        videoBtn.classList.remove('btn-danger');
                        videoBtn.classList.add('btn-secondary');
                    }
                }
            }
        } catch (error) {
            console.error('Error toggling video:', error);
            alert('Unable to access camera. Please check permissions and try again.');
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        const muteBtn = document.querySelector('.btn-outline:has(.fa-volume-mute)');
        
        if (muteBtn) {
            if (this.isMuted) {
                muteBtn.innerHTML = '<i class="fas fa-volume-up"></i> Mute';
            } else {
                muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Mute';
            }
        }
        
        this.addChatMessage('system', this.isMuted ? 'Microphone muted' : 'Microphone unmuted');
    }

    // Chat Functions
    addChatMessage(type, text) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        const time = new Date().toLocaleTimeString();
        messageDiv.innerHTML = `
            <span class="message-time">${time}</span>
            <span class="message-text">${text}</span>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    sendChatMessage() {
        const chatInput = document.getElementById('chatInput');
        if (!chatInput || !chatInput.value.trim()) return;
        
        const message = chatInput.value.trim();
        this.addChatMessage('user', message);
        
        // Clear input
        chatInput.value = '';
        
        // Add system response (simplified)
        setTimeout(() => {
            this.addChatMessage('system', 'Thank you for your message. Focus on your interview questions.');
        }, 1000);
    }

    // Tab Functions
    switchTab(tabName) {
        // Hide all tabs
        const tabContents = document.querySelectorAll('.tab-content');
        const tabBtns = document.querySelectorAll('.tab-btn');
        
        tabContents.forEach(content => content.classList.remove('active'));
        tabBtns.forEach(btn => btn.classList.remove('active'));
        
        // Show selected tab
        const selectedContent = document.getElementById(`${tabName}Tab`);
        const selectedBtn = document.querySelector(`[onclick="switchTab('${tabName}')"]`);
        
        if (selectedContent) selectedContent.classList.add('active');
        if (selectedBtn) selectedBtn.classList.add('active');
        
        // Load tab-specific content
        if (tabName === 'feedback') {
            this.updateFeedbackTab();
        }
    }

    updateFeedbackTab() {
        const feedbackContainer = document.getElementById('feedbackContainer');
        if (!feedbackContainer) return;
        
        if (this.scores.length === 0) {
            feedbackContainer.innerHTML = '<p>Complete questions to see feedback here.</p>';
            return;
        }
        
        let feedbackHTML = '<div class="feedback-summary">';
        feedbackHTML += `<h4>Overall Score: ${this.calculateOverallScore()}/10</h4>`;
        feedbackHTML += '<div class="feedback-items">';
        
        this.questions.forEach((question, index) => {
            const score = this.scores[index] || 0;
            const answer = this.answers[index];
            const status = answer?.skipped ? 'Skipped' : (answer ? 'Answered' : 'Not answered');
            
            feedbackHTML += `
                <div class="feedback-item">
                    <div class="feedback-question">
                        <strong>Q${index + 1}:</strong> ${question}
                    </div>
                    <div class="feedback-status">
                        <span class="status ${status.toLowerCase().replace(' ', '-')}">${status}</span>
                        ${score > 0 ? `<span class="score">Score: ${score}/10</span>` : ''}
                    </div>
                </div>
            `;
        });
        
        feedbackHTML += '</div></div>';
        feedbackContainer.innerHTML = feedbackHTML;
    }

    calculateOverallScore() {
        const answeredScores = this.scores.filter(score => score > 0);
        if (answeredScores.length === 0) return 0;
        
        const total = answeredScores.reduce((sum, score) => sum + score, 0);
        return Math.round(total / answeredScores.length);
    }

    // Notes Functions
    autoSaveNotes() {
        // Auto-save notes every 5 seconds
        clearTimeout(this.notesTimeout);
        this.notesTimeout = setTimeout(() => {
            this.saveNotes();
        }, 5000);
    }

    saveNotes() {
        if (this.notes.trim()) {
            localStorage.setItem('interview_notes', this.notes);
            this.addChatMessage('system', 'Notes saved automatically.');
        }
    }

    // Utility Functions
    repeatQuestion() {
        const currentQuestion = this.questions[this.currentQuestionIndex];
        if (currentQuestion) {
            this.addChatMessage('system', `Repeating question: ${currentQuestion}`);
            
            // In a real app, you might use text-to-speech here
            // For now, just show in chat
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    // Interview Management
    endInterview() {
        const modal = document.getElementById('endInterviewModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeEndModal() {
        const modal = document.getElementById('endInterviewModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    async confirmEndInterview() {
        try {
            // Save interview results
            await this.saveInterviewResults();
            
            // Close modal
            this.closeEndModal();
            
            // Redirect to results page or home
            window.location.href = '/';
            
        } catch (error) {
            console.error('Error ending interview:', error);
            alert('Error ending interview. Please try again.');
        }
    }

    async saveInterviewResults() {
        const results = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            questions: this.questions,
            answers: this.answers,
            scores: this.scores,
            totalScore: this.calculateOverallScore(),
            notes: this.notes,
            duration: this.interviewStartTime ? Date.now() - this.interviewStartTime : 0
        };
        
        try {
            const response = await fetch('/interview/save-results', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(results)
            });
            
            if (!response.ok) {
                throw new Error('Failed to save results');
            }
            
            // Also save to localStorage
            localStorage.setItem(`interview_${results.id}`, JSON.stringify(results));
            
        } catch (error) {
            console.error('Error saving results:', error);
            throw error;
        }
    }

    updateInterviewInfo() {
        const interviewTypeDisplay = document.getElementById('interviewTypeDisplay');
        if (interviewTypeDisplay && this.interviewData) {
            interviewTypeDisplay.textContent = this.interviewData.interviewType || 'General Interview';
        }
    }
}

// Navigation Functions
function goBack() {
    if (confirm('Are you sure you want to leave the interview? Your progress will be saved.')) {
        window.location.href = '/';
    }
}

// Initialize the interface when the page loads
document.addEventListener('DOMContentLoaded', async () => {
    window.interviewInterface = new InterviewInterface();
    await window.interviewInterface.initializeInterface();
});

// Global functions for HTML onclick handlers
function startAnswer() {
    if (window.interviewInterface) {
        window.interviewInterface.startAnswer();
    }
}

function stopAnswer() {
    if (window.interviewInterface) {
        window.interviewInterface.stopAnswer();
    }
}

function skipQuestion() {
    if (window.interviewInterface) {
        window.interviewInterface.skipQuestion();
    }
}

function repeatQuestion() {
    if (window.interviewInterface) {
        window.interviewInterface.repeatQuestion();
    }
}

function nextQuestion() {
    if (window.interviewInterface) {
        window.interviewInterface.nextQuestion();
    }
}

function previousQuestion() {
    if (window.interviewInterface) {
        window.interviewInterface.previousQuestion();
    }
}

function toggleVideo() {
    if (window.interviewInterface) {
        window.interviewInterface.toggleVideo();
    }
}

function toggleMute() {
    if (window.interviewInterface) {
        window.interviewInterface.toggleMute();
    }
}

function toggleFullscreen() {
    if (window.interviewInterface) {
        window.interviewInterface.toggleFullscreen();
    }
}

function switchTab(tabName) {
    if (window.interviewInterface) {
        window.interviewInterface.switchTab(tabName);
    }
}

function sendChatMessage() {
    if (window.interviewInterface) {
        window.interviewInterface.sendChatMessage();
    }
}

function saveNotes() {
    if (window.interviewInterface) {
        window.interviewInterface.saveNotes();
    }
}

function endInterview() {
    if (window.interviewInterface) {
        window.interviewInterface.endInterview();
    }
}

function closeEndModal() {
    if (window.interviewInterface) {
        window.interviewInterface.closeEndModal();
    }
}

function confirmEndInterview() {
    if (window.interviewInterface) {
        window.interviewInterface.confirmEndInterview();
    }
}
