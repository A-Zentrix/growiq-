console.log('ATS Resume Scorer JavaScript loaded successfully!');

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, checking elements...');
    
    const uploadForm = document.getElementById('uploadForm');
    const fileInput = document.getElementById('resumeFile');
    const resultDiv = document.getElementById('result');
    
    console.log('Upload form found:', uploadForm);
    console.log('File input found:', fileInput);
    console.log('Result div found:', resultDiv);
    
    if (!uploadForm) {
        console.error('Upload form not found!');
        return;
    }
    
    if (!fileInput) {
        console.error('File input not found!');
        return;
    }
    
    console.log('Setting up form event listener...');
    
    uploadForm.addEventListener('submit', async function(e) {
        console.log('Form submitted!');
        e.preventDefault();
        console.log('Prevented default form submission');
        
        if (!fileInput.files.length) {
            console.log('No file selected');
            resultDiv.innerHTML = '<span style="color:red">Please select a PDF file.</span>';
            return;
        }
        
        const file = fileInput.files[0];
        console.log('Selected file:', file);
        
        if (file.type !== 'application/pdf') {
            console.log('File type not PDF:', file.type);
            resultDiv.innerHTML = '<span style="color:red">Only PDF files are supported.</span>';
            return;
        }
        
        // Show enhanced loading animation
        resultDiv.innerHTML = `
            <div class="loading-container">
                <div class="spinner"></div>
                <h3 style="color: #007bff; margin-bottom: 15px; animation: fadeInUp 0.8s ease-out;">Processing Your Resume...</h3>
                <p style="color: #666; margin-bottom: 10px; animation: fadeInUp 0.8s ease-out 0.2s both;">We're analyzing your document using AI</p>
                <div style="display: flex; justify-content: center; gap: 10px; margin-top: 20px;">
                    <div style="width: 8px; height: 8px; background: #007bff; border-radius: 50%; animation: bounce 1.4s ease-in-out infinite both;"></div>
                    <div style="width: 8px; height: 8px; background: #007bff; border-radius: 50%; animation: bounce 1.4s ease-in-out infinite both 0.2s;"></div>
                    <div style="width: 8px; height: 8px; background: #007bff; border-radius: 50%; animation: bounce 1.4s ease-in-out infinite both 0.4s;"></div>
                </div>
                <style>
                    @keyframes bounce {
                        0%, 80%, 100% { transform: scale(0); }
                        40% { transform: scale(1); }
                    }
                </style>
            </div>
        `;
        
        const formData = new FormData();
        formData.append('file', file);
        console.log('Starting upload...');
        
        try {
            const response = await fetch('/resume-tester/score-resume', {
                method: 'POST',
                body: formData
            });
            console.log('Response received:', response);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Data parsed:', data);
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            console.log('Response OK, creating results...');
            
            // Create results with enhanced animations
            let resultsHTML = `
                <div class="results-container">
                    <div class="score-display" style="margin-bottom: 30px;">
                        <h2 style="text-align: center; color: #007bff;">🎯 Resume Analysis Results</h2>
                        <div style="text-align: center; margin: 20px 0; padding: 30px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 20px; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);">
                            <h3 style="margin: 0; color: white; font-size: 3em; text-shadow: 0 2px 10px rgba(0,0,0,0.3);">${data.total_score}/100</h3>
                            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 1.1em;">${getScoreMessage(data.total_score)}</p>
                        </div>
                    </div>
            `;
            
            // Add category scores with staggered animations
            resultsHTML += '<div class="charts-grid">';
            for (let i = 0; i < data.labels.length; i++) {
                const maxScore = i === 3 ? 15 : (i === 4 ? 10 : 25);
                const percentage = Math.round((data.scores[i] / maxScore) * 100);
                const delay = i * 0.2; // Stagger animation delay
                
                resultsHTML += `
                    <div class="arc-chart-container" style="animation-delay: ${delay}s;">
                        <h4 style="margin: 0 0 15px 0; color: #333; font-size: 1.1em;">${data.labels[i]}</h4>
                        <div style="position: relative; width: 120px; height: 120px; margin: 0 auto 15px auto;">
                            <svg width="120" height="120" viewBox="0 0 120 120" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.15));">
                                <!-- Background circle -->
                                <circle cx="60" cy="60" r="50" fill="none" stroke="#e9ecef" stroke-width="8"/>
                                <!-- Progress arc with enhanced animation -->
                                <circle cx="60" cy="60" r="50" fill="none" 
                                    stroke="${getCategoryColor(i)}" stroke-width="8" 
                                    stroke-linecap="round"
                                    stroke-dasharray="${2 * Math.PI * 50}"
                                    stroke-dashoffset="${2 * Math.PI * 50 * (1 - percentage / 100)}"
                                    transform="rotate(-90 60 60)"
                                    style="transition: stroke-dashoffset 1.5s ease-out; animation: drawArc${i} 2s ease-out ${delay + 0.5}s forwards;"/>
                            </svg>
                            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); animation: fadeInScale 0.8s ease-out ${delay + 1}s both;">
                                <div style="font-size: 1.3em; font-weight: bold; color: #007bff; text-shadow: 0 1px 2px rgba(0,0,0,0.1);">${data.scores[i]}</div>
                                <div style="font-size: 0.8em; color: #666;">/ ${maxScore}</div>
                            </div>
                        </div>
                        <div style="font-size: 0.9em; color: #666; line-height: 1.4; max-height: 80px; overflow-y: auto; animation: fadeInUp 0.8s ease-out ${delay + 1.2}s both;">${data.explanations[i]}</div>
                        <div style="margin-top: 10px; padding: 8px; background: ${getCategoryColor(i)}20; border-radius: 6px; font-size: 0.8em; color: ${getCategoryColor(i)}; font-weight: 500; animation: slideInRight 0.8s ease-out ${delay + 1.4}s both;">
                            ${percentage}% Complete
                        </div>
                    </div>
                `;
            }
            resultsHTML += '</div>';
            
            // Add enhanced CSS animations
            resultsHTML += `
                <style>
                    @keyframes drawArc0 {
                        from { stroke-dashoffset: ${2 * Math.PI * 50}; }
                        to { stroke-dashoffset: ${2 * Math.PI * 50 * (1 - Math.min(data.scores[0] / 25, 1))}; }
                    }
                    @keyframes drawArc1 {
                        from { stroke-dashoffset: ${2 * Math.PI * 50}; }
                        to { stroke-dashoffset: ${2 * Math.PI * 50 * (1 - Math.min(data.scores[1] / 25, 1))}; }
                    }
                    @keyframes drawArc2 {
                        from { stroke-dashoffset: ${2 * Math.PI * 50}; }
                        to { stroke-dashoffset: ${2 * Math.PI * 50 * (1 - Math.min(data.scores[2] / 25, 1))}; }
                    }
                    @keyframes drawArc3 {
                        from { stroke-dashoffset: ${2 * Math.PI * 50}; }
                        to { stroke-dashoffset: ${2 * Math.PI * 50 * (1 - Math.min(data.scores[3] / 15, 1))}; }
                    }
                    @keyframes drawArc4 {
                        from { stroke-dashoffset: ${2 * Math.PI * 50}; }
                        to { stroke-dashoffset: ${2 * Math.PI * 50 * (1 - Math.min(data.scores[4] / 10, 1))}; }
                    }
                    
                    @keyframes fadeInScale {
                        from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    }
                    
                    @keyframes slideInRight {
                        from { opacity: 0; transform: translateX(30px); }
                        to { opacity: 1; transform: translateX(0); }
                    }
                    
                    .arc-chart-container {
                        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                        position: relative;
                        overflow: hidden;
                    }
                    
                    .arc-chart-container:hover {
                        transform: translateY(-8px) scale(1.02);
                        box-shadow: 0 15px 35px rgba(0,0,0,0.15);
                    }
                    
                    .arc-chart-container::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: -100%;
                        width: 100%;
                        height: 100%;
                        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
                        transition: left 0.5s;
                    }
                    
                    .arc-chart-container:hover::before {
                        left: 100%;
                    }
                </style>
            `;
            
            // Add detailed explanations with animation
            resultsHTML += `
                <div style="background: #f8f9fa; padding: 25px; border-radius: 16px; margin-top: 30px; animation: slideInUp 1s ease-out 2s both; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                    <h3 style="color: #333; margin-bottom: 20px; text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 10px;">📊 Detailed Analysis</h3>
                    <ul style="color: #555; line-height: 1.6; padding-left: 20px;">
            `;
            
            for (let i = 0; i < data.labels.length; i++) {
                resultsHTML += `<li style="margin-bottom: 15px; animation: fadeInLeft 0.8s ease-out ${2.2 + i * 0.1}s both;"><strong style="color: #007bff;">${data.labels[i]}:</strong> ${data.explanations[i]}</li>`;
            }
            
            resultsHTML += `
                    </ul>
                </div>
                
                <style>
                    @keyframes fadeInLeft {
                        from { opacity: 0; transform: translateX(-30px); }
                        to { opacity: 1; transform: translateX(0); }
                    }
                </style>
            `;
            
            // Display results
            resultDiv.innerHTML = resultsHTML;
            console.log('Results displayed successfully');
            
            // Scroll to results with smooth animation
            setTimeout(() => {
                resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 500);
            
        } catch (err) {
            console.error('Error occurred:', err);
            resultDiv.innerHTML = `
                <div style="color:red; text-align: center; padding: 20px; animation: shake 0.5s ease-in-out;">
                    <h3>❌ Error Processing Resume</h3>
                    <p>${err.message}</p>
                    <p>Please try again or contact support if the problem persists.</p>
                </div>
                <style>
                    @keyframes shake {
                        0%, 100% { transform: translateX(0); }
                        25% { transform: translateX(-10px); }
                        75% { transform: translateX(10px); }
                    }
                </style>
            `;
        }
    });
    
    console.log('Form event listener set up successfully');
});

function getCategoryColor(index) {
    const colors = [
        '#ff6b6b', // Content Quality - Red
        '#4ecdc4', // Skills Match - Teal
        '#45b7d1', // Experience - Blue
        '#f9ca24', // Format - Yellow
        '#6c5ce7'  // Education - Purple
    ];
    return colors[index];
}

function getScoreMessage(score) {
    if (score >= 90) return "🏆 Excellent! Your resume is highly optimized for ATS systems.";
    if (score >= 80) return "🥇 Very Good! Your resume is well-optimized for ATS screening.";
    if (score >= 70) return "🥈 Good! Your resume meets most ATS requirements.";
    if (score >= 60) return "🥉 Fair! Consider implementing suggested improvements.";
    return "📝 Needs Improvement! Review and implement the recommendations above.";
} 