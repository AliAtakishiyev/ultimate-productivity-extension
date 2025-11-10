// blocked.js - Script for blocked page

// Motivational quotes for students
const motivationalQuotes = [
    {
        text: "Success is the sum of small efforts repeated day in and day out.",
        author: "Robert Collier"
    },
    {
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt"
    },
    {
        text: "Don't watch the clock; do what it does. Keep going.",
        author: "Sam Levenson"
    },
    {
        text: "The expert in anything was once a beginner.",
        author: "Helen Hayes"
    },
    {
        text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill"
    },
    {
        text: "Education is the most powerful weapon which you can use to change the world.",
        author: "Nelson Mandela"
    },
    {
        text: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
    },
    {
        text: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt"
    },
    {
        text: "I have not failed. I've just found 10,000 ways that won't work.",
        author: "Thomas Edison"
    },
    {
        text: "It does not matter how slowly you go as long as you do not stop.",
        author: "Confucius"
    },
    {
        text: "The only person you are destined to become is the person you decide to be.",
        author: "Ralph Waldo Emerson"
    },
    {
        text: "If you can dream it, you can do it.",
        author: "Walt Disney"
    },
    {
        text: "The way to get started is to quit talking and begin doing.",
        author: "Walt Disney"
    },
    {
        text: "Innovation distinguishes between a leader and a follower.",
        author: "Steve Jobs"
    },
    {
        text: "I've missed more than 9,000 shots in my career. I've lost almost 300 games. Twenty-six times I've been trusted to take the game-winning shot and missed. I've failed over and over and over again in my life. And that is why I succeed.",
        author: "Michael Jordan"
    },
    {
        text: "The greatest glory in living lies not in never falling, but in rising every time we fall.",
        author: "Nelson Mandela"
    },
    {
        text: "Life is what happens to you while you're busy making other plans.",
        author: "John Lennon"
    },
    {
        text: "You miss 100% of the shots you don't take.",
        author: "Wayne Gretzky"
    },
    {
        text: "The only impossible journey is the one you never begin.",
        author: "Tony Robbins"
    },
    {
        text: "In the middle of difficulty lies opportunity.",
        author: "Albert Einstein"
    },
    {
        text: "I would rather die of passion than of boredom.",
        author: "Vincent van Gogh"
    },
    {
        text: "A person who never made a mistake never tried anything new.",
        author: "Albert Einstein"
    },
    {
        text: "The person who says it cannot be done should not interrupt the person who is doing it.",
        author: "Chinese Proverb"
    },
    {
        text: "There are no traffic jams along the extra mile.",
        author: "Roger Staubach"
    },
    {
        text: "It is during our darkest moments that we must focus to see the light.",
        author: "Aristotle"
    },
    {
        text: "Don't let yesterday take up too much of today.",
        author: "Will Rogers"
    },
    {
        text: "I've learned that people will forget what you said, people will forget what you did, but people will never forget how you made them feel.",
        author: "Maya Angelou"
    },
    {
        text: "If you are working on something exciting that you really care about, you don't have to be pushed. The vision pulls you.",
        author: "Steve Jobs"
    },
    {
        text: "People who are crazy enough to think they can change the world, are the ones who do.",
        author: "Rob Siltanen"
    },
    {
        text: "We may encounter many defeats but we must not be defeated.",
        author: "Maya Angelou"
    },
    {
        text: "Knowing is not enough; we must apply. Wishing is not enough; we must do.",
        author: "Johann Wolfgang von Goethe"
    },
    {
        text: "Imagine your life is perfect in every respect; what would it look like?",
        author: "Brian Tracy"
    },
    {
        text: "We become what we think about most of the time, and that's the strangest secret.",
        author: "Earl Nightingale"
    },
    {
        text: "The best time to plant a tree was 20 years ago. The second best time is now.",
        author: "Chinese Proverb"
    },
    {
        text: "You can't use up creativity. The more you use, the more you have.",
        author: "Maya Angelou"
    },
    {
        text: "Dream big and dare to fail.",
        author: "Norman Vaughan"
    },
    {
        text: "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do.",
        author: "Mark Twain"
    },
    {
        text: "Don't let the fear of losing be greater than the excitement of winning.",
        author: "Robert Kiyosaki"
    },
    {
        text: "If you want to lift yourself up, lift up someone else.",
        author: "Booker T. Washington"
    },
    {
        text: "I attribute my success to this: I never gave or took any excuse.",
        author: "Florence Nightingale"
    },
    {
        text: "You don't have to be great to start, but you have to start to be great.",
        author: "Zig Ziglar"
    },
    {
        text: "If you can't explain it simply, you don't understand it well enough.",
        author: "Albert Einstein"
    },
    {
        text: "There are two types of people who will tell you that you cannot make a difference in this world: those who are afraid to try and those who are afraid you will succeed.",
        author: "Ray Goforth"
    },
    {
        text: "You are never too old to set another goal or to dream a new dream.",
        author: "C.S. Lewis"
    },
    {
        text: "The greatest wealth is to live content with little.",
        author: "Plato"
    },
    {
        text: "If you're going through hell, keep going.",
        author: "Winston Churchill"
    },
    {
        text: "The man who moves a mountain begins by carrying away small stones.",
        author: "Confucius"
    },
    {
        text: "The biggest risk is not taking any risk. In a world that's changing really quickly, the only strategy that is guaranteed to fail is not taking risks.",
        author: "Mark Zuckerberg"
    },
    {
        text: "Things work out best for those who make the best of how things work out.",
        author: "John Wooden"
    },
    {
        text: "To live is the rarest thing in the world. Most people just exist.",
        author: "Oscar Wilde"
    },
    {
        text: "If you do what you've always done, you'll get what you've always gotten.",
        author: "Tony Robbins"
    }
];

// Display a random motivational quote
function displayRandomQuote() {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    const quote = motivationalQuotes[randomIndex];
    
    const quoteContainer = document.getElementById('motivational-quote');
    const quoteText = quoteContainer.querySelector('.quote-text');
    const quoteAuthor = quoteContainer.querySelector('.quote-author');
    
    quoteText.textContent = quote.text;
    quoteAuthor.textContent = `— ${quote.author}`;
}

document.addEventListener('DOMContentLoaded', function() {
    // Display initial quote
    displayRandomQuote();
    
    // Change quote every 30 seconds
    setInterval(displayRandomQuote, 30000);
    
    // Get button elements
    const goBackBtn = document.getElementById('go-back-btn');
    const unlock5MinBtn = document.getElementById('unlock-5min-btn');
    const disableStudyModeBtn = document.getElementById('disable-study-mode-btn');
    const disableModal = document.getElementById('disable-modal');
    const stayFocusedBtn = document.getElementById('stay-focused-btn');
    const confirmDisableBtn = document.getElementById('confirm-disable-btn');
    
    // Go Back button - navigate to a safe page (new tab page)
    goBackBtn.addEventListener('click', function() {
        // Navigate to a safe default page (new tab) to avoid redirect loops
        chrome.runtime.sendMessage({
            action: 'navigateToNewTab'
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error navigating to new tab:', chrome.runtime.lastError.message);
                // Fallback: try going back in history
                try {
                    if (window.history.length > 1) {
                        window.history.back();
                    } else {
                        // Last resort: navigate to about:blank
                        window.location.href = 'about:blank';
                    }
                } catch (error) {
                    console.error('Error with fallback navigation:', error);
                }
                return;
            }
            
            if (!response || !response.success) {
                // Fallback: try going back in history
                try {
                    if (window.history.length > 1) {
                        window.history.back();
                    } else {
                        window.location.href = 'about:blank';
                    }
                } catch (error) {
                    console.error('Error with fallback navigation:', error);
                }
            }
        });
    });
    
    // Unlock for 5 minutes button
    unlock5MinBtn.addEventListener('click', function() {
        // Disable button to prevent multiple clicks
        unlock5MinBtn.disabled = true;
        unlock5MinBtn.textContent = 'Unlocking...';
        
        // Get original URL - try multiple reliable sources
        let originalUrl = null;
        
        // Method 1: URL parameter (most reliable when present)
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const urlParam = urlParams.get('url');
            if (urlParam) {
                originalUrl = decodeURIComponent(urlParam);
            }
        } catch (error) {
            console.warn('Could not extract URL from parameter:', error);
        }
        
        // Method 2: document.referrer (reliable fallback - contains the original URL that was blocked)
        if (!originalUrl && document.referrer) {
            const referrer = document.referrer.trim();
            // Make sure it's a valid HTTP(S) URL and not the blocked page itself
            if (referrer && 
                (referrer.startsWith('http://') || referrer.startsWith('https://')) &&
                !referrer.includes('blocked.html')) {
                originalUrl = referrer;
                console.log('Using referrer as original URL:', originalUrl);
            }
        }
        
        // Send message to background script with the URL
        chrome.runtime.sendMessage({ 
            action: 'unlockDomainTemporarily',
            originalUrl: originalUrl
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error:', chrome.runtime.lastError.message);
                unlock5MinBtn.disabled = false;
                unlock5MinBtn.textContent = 'Unlock for 5 Minutes';
                return;
            }
            
            if (response && response.success) {
                // Background script will navigate to the URL
                unlock5MinBtn.textContent = 'Unlocked!';
            } else {
                console.error('Failed to unlock:', response?.error);
                unlock5MinBtn.disabled = false;
                unlock5MinBtn.textContent = 'Unlock for 5 Minutes';
            }
        });
    });
    
    function openDisableModal() {
        if (!disableModal) return;
        disableModal.classList.add('is-visible');
        disableModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        if (confirmDisableBtn) {
            confirmDisableBtn.disabled = false;
            confirmDisableBtn.textContent = 'Disable Study Mode';
            confirmDisableBtn.focus();
        }
    }

    function closeDisableModal() {
        if (!disableModal) return;
        disableModal.classList.remove('is-visible');
        disableModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    if (disableModal && stayFocusedBtn && confirmDisableBtn) {
        // Disable Study Mode button opens the motivational modal
        disableStudyModeBtn.addEventListener('click', function() {
            openDisableModal();
        });

        // Keep studying button simply closes the modal
        stayFocusedBtn.addEventListener('click', function() {
            closeDisableModal();
            disableStudyModeBtn.focus();
        });

        // Confirm disable button - performs the actual action
        confirmDisableBtn.addEventListener('click', function() {
            confirmDisableBtn.disabled = true;
            confirmDisableBtn.textContent = 'Disabling...';

            chrome.runtime.sendMessage({ action: 'setStudyMode', enabled: false }, (response) => {
                if (chrome.runtime.lastError) {
                    console.error('Error disabling study mode:', chrome.runtime.lastError.message);
                    confirmDisableBtn.disabled = false;
                    confirmDisableBtn.textContent = 'Disable Study Mode';
                    return;
                }

                if (response && response.studyModeActive === false) {
                    closeDisableModal();
                    window.history.back();
                } else {
                    console.warn('Failed to disable study mode:', response);
                    confirmDisableBtn.disabled = false;
                    confirmDisableBtn.textContent = 'Disable Study Mode';
                }
            });
        });

        // Close modal when clicking outside the card
        disableModal.addEventListener('click', function(event) {
            if (event.target === disableModal) {
                closeDisableModal();
                disableStudyModeBtn.focus();
            }
        });

        // Allow closing with Escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && disableModal.classList.contains('is-visible')) {
                closeDisableModal();
                disableStudyModeBtn.focus();
            }
        });
    } else {
        // Fallback in case modal is missing
        disableStudyModeBtn.addEventListener('click', function() {
            chrome.runtime.sendMessage({ action: 'setStudyMode', enabled: false }, (response) => {
                if (response && response.studyModeActive === false) {
                    window.history.back();
                }
            });
        });
    }
    
    // Add click animation to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
});