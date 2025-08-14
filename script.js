// Configuración
const config = {
    stars: 800,
    messages: 15,
    baseSpeed: 6,
    safeDistance: 120,
    maxDistance: Math.min(window.innerWidth, window.innerHeight) * 0.5,
    maxZ: 1200
};

// Variables globales
const universe = document.getElementById('universe');
const center = { 
    x: window.innerWidth / 2, 
    y: window.innerHeight / 2 
};
const activeMessages = [];
const audio = document.getElementById('bg-music');

// Frases románticas (tus frases actualizadas)
const loveMessages = [
    "TE AMO", "TE EXTRAÑO", "TE DESEO", "TE ADORO",
    "TE PIENSO", "TE QUIERO", "YA QUIERO VERTE", "PERDÓN POR TODO",
    "CONTIGO SIEMPRE", "ERES MI TODO", "SOLO ERES TÚ", "ERES MI MITAD",
    "TE NECESITO", "ME HACES FALTA", "ME GUSTAS MUCHO", "ERES MI COMPLEMENTO",
    "MI CORAZÓN NECESITA DE TI", "TE AMO", "GRACIAS POR EXISTIR", "SOY TUYO",
    "ME QUIERO CASAR CONTIGO", "ERES MI FELICIDAD", "ERES MI PRESENTE", "ERES MI FUTURO",
    "NO DEJO DE PENSAR EN TI", "ERES UNA MUJER MARAVILLOSA", "VALES MUCHO", 
    "ESTOY ORGULLOSO DE TI", "NUNCA TE RINDAS", "ERES VALIENTE Y FUERTE"
];

// Función para manejar la reproducción de música
function handleMusic() {
    // Intentar reproducción automática (funcionará en desktop)
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            // En móviles: mostrar mensaje táctil invisible
            const tapMessage = document.createElement('div');
            tapMessage.style.position = 'fixed';
            tapMessage.style.top = '0';
            tapMessage.style.left = '0';
            tapMessage.style.width = '100%';
            tapMessage.style.height = '100%';
            tapMessage.style.zIndex = '1000';
            tapMessage.style.cursor = 'pointer';
            tapMessage.title = 'Toca para iniciar la música';
            document.body.appendChild(tapMessage);
            
            // Reproducir al primer toque
            tapMessage.addEventListener('click', () => {
                audio.play();
                tapMessage.remove();
            }, { once: true });
        });
    }
}

// Crear mensajes
function createMessage() {
    const msg = document.createElement('div');
    msg.className = 'love-message';
    msg.textContent = loveMessages[Math.floor(Math.random() * loveMessages.length)];
    
    let x, y, z;
    let validPosition = false;
    let attempts = 0;
    
    while (!validPosition && attempts < 100) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * config.maxDistance * 0.8;
        
        x = Math.cos(angle) * distance;
        y = Math.sin(angle) * distance;
        z = -config.maxZ - Math.random() * 800;
        
        validPosition = true;
        
        for (const other of activeMessages) {
            const dx = Math.abs(x - other.x);
            const dy = Math.abs(y - other.y);
            
            if (dx < config.safeDistance && dy < config.safeDistance) {
                validPosition = false;
                break;
            }
        }
        
        attempts++;
    }
    
    msg.dataset.x = x;
    msg.dataset.y = y;
    msg.dataset.z = z;
    msg.dataset.speed = config.baseSpeed + Math.random() * 3;
    
    msg.style.color = Math.random() > 0.5 ? 
        'rgba(255, 223, 186, 0.95)' : 
        'rgba(255, 105, 180, 0.95)';
    msg.style.textShadow = `0 0 15px ${msg.style.color.replace('0.95', '0.7')}`;
    
    universe.appendChild(msg);
    activeMessages.push({ x, y, z, element: msg });
    
    return msg;
}

// Crear estrellas
function createStars() {
    for (let i = 0; i < config.stars; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const radius = 30 + Math.random() * config.maxDistance * 1.5;
        
        star.dataset.x = Math.sin(phi) * Math.cos(theta) * radius;
        star.dataset.y = Math.sin(phi) * Math.sin(theta) * radius;
        star.dataset.z = Math.cos(phi) * radius - 1500;
        star.dataset.speed = 5 + Math.random() * 10;
        
        const size = 0.5 + Math.random();
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.boxShadow = `0 0 ${3 + Math.random() * 7}px ${Math.random()}px rgba(255, 255, 255, ${0.6 + Math.random() * 0.3})`;
        
        universe.appendChild(star);
    }
}

// Animación
function animate() {
    const stars = document.querySelectorAll('.star');
    const messages = document.querySelectorAll('.love-message');
    
    stars.forEach(star => {
        let z = parseFloat(star.dataset.z) + parseFloat(star.dataset.speed) * 0.6;
        star.dataset.z = z;
        
        if (z > 800) {
            z = -1500 - Math.random() * 1000;
            star.dataset.z = z;
        }
        
        const scale = 1200 / (1200 - z);
        star.style.transform = `translate3d(${center.x + parseFloat(star.dataset.x) * scale}px, ${center.y + parseFloat(star.dataset.y) * scale}px, ${z}px) scale(${scale})`;
        star.style.opacity = Math.min(1, (1500 + z) / 1500);
    });
    
    messages.forEach(msg => {
        let z = parseFloat(msg.dataset.z) + parseFloat(msg.dataset.speed) * 0.5;
        msg.dataset.z = z;
        
        if (z > 300) {
            msg.remove();
            const index = activeMessages.findIndex(m => m.element === msg);
            if (index > -1) activeMessages.splice(index, 1);
            createMessage();
            return;
        }
        
        const scale = 1000 / (1000 - z);
        const x = center.x + parseFloat(msg.dataset.x) * scale;
        const y = center.y + parseFloat(msg.dataset.y) * scale;
        
        msg.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(${scale * 0.8})`;
        msg.style.opacity = Math.min(1, (700 + z) / 700);
    });
    
    requestAnimationFrame(animate);
}

// Inicialización
function init() {
    createStars();
    
    for (let i = 0; i < config.messages; i++) {
        setTimeout(createMessage, i * 400);
    }
    
    animate();
    handleMusic(); // Iniciar manejo de música
    
    window.addEventListener('resize', () => {
        center.x = window.innerWidth / 2;
        center.y = window.innerHeight / 2;
        config.maxDistance = Math.min(window.innerWidth, window.innerHeight) * 0.5;
    });
}

document.addEventListener('DOMContentLoaded', init);