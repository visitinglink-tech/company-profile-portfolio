# Portfolio Project - Complete Code Structure

## Project Structure
```
portfolio/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── About.tsx
│   │   ├── Contact.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── Projects.tsx
│   │   └── ui/
│   │       ├── ProjectCard.tsx
│   │       └── SkillCard.tsx
│   ├── data/
│   │   ├── projects.ts
│   │   └── skills.ts
│   ├── styles/
│   │   └── animations.css
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 📁 ROOT FILES

### package.json
```json
{
  "name": "vite-react-typescript-starter",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.344.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@eslint/js": "^9.9.1",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.18",
    "eslint": "^9.9.1",
    "eslint-plugin-react-hooks": "^5.1.0-rc.0",
    "eslint-plugin-react-refresh": "^0.4.11",
    "globals": "^15.9.0",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.5.3",
    "typescript-eslint": "^8.3.0",
    "vite": "^5.4.2"
  }
}
```

### index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Arpit | Developer & Designer Portfolio</title>
    <meta name="description" content="Arpit's portfolio showcasing web development and C programming projects with modern design and clean code.">
    <!-- Google Fonts: Inter for clean, modern typography -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### vite.config.ts
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
```

### tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        // Custom colors can be added here if needed
      },
      animation: {
        'fade-in': 'fadeIn 1s ease-in-out',
        'fade-in-up': 'fadeInUp 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
```

### postcss.config.js
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

### eslint.config.js
```javascript
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  }
);
```

---

## 📁 SRC FILES

### src/main.tsx
```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

### src/App.tsx
```typescript
import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import './styles/animations.css';

function App() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <main>
        <Hero />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
```

### src/index.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### src/vite-env.d.ts
```typescript
/// <reference types="vite/client" />
```

---

## 📁 COMPONENTS

### src/components/Header.tsx
```typescript
import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'About', href: '#about' },
    { name: 'Projects', href: '#projects' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-black/95 backdrop-blur-xl border-b border-gray-700/50 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center">
        <a
          href="#home"
          className="text-2xl font-bold text-white hover:text-purple-400 transition-colors duration-300"
        >
          ARPIT
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link, index) => (
            <a
              key={link.name}
              href={link.href}
              className="relative text-gray-300 hover:text-white font-medium transition-all duration-500 group px-4 py-2 rounded-lg overflow-hidden"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Background hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-lg"></div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 bg-purple-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg blur-sm"></div>
              
              {/* Text */}
              <span className="relative z-10">{link.name}</span>
              
              {/* Animated underline */}
              <span className="absolute -bottom-1 left-4 w-0 h-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-white transition-all duration-500 group-hover:w-8 rounded-full"></span>
              
              {/* Side glow bars */}
              <span className="absolute left-0 top-1/2 transform -translate-y-1/2 w-0.5 h-0 bg-blue-400 transition-all duration-500 group-hover:h-6 rounded-full"></span>
              <span className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0.5 h-0 bg-white transition-all duration-500 group-hover:h-6 rounded-full"></span>
            </a>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 text-white hover:text-purple-400 transition-colors duration-300"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden absolute w-full bg-black/95 backdrop-blur-xl border-b border-gray-700/50 transition-all duration-300 ${
          isMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
        } overflow-hidden`}
      >
        <nav className="container mx-auto px-6 py-4 space-y-4">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="block text-gray-300 hover:text-purple-400 transition-colors duration-300"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.name}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
```

### src/components/Hero.tsx
```typescript
import React, { useEffect, useState } from 'react';
import { ChevronDown, Download, Mail } from 'lucide-react';

const Hero: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typeSpeed, setTypeSpeed] = useState(150);
  
  const roles = ['Web Developer', 'C Programmer', 'Problem Solver', 'Tech Enthusiast'];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const handleTyping = () => {
      const currentRole = roles[currentRoleIndex];
      
      if (isDeleting) {
        setCurrentText(currentRole.substring(0, currentText.length - 1));
        setTypeSpeed(75);
      } else {
        setCurrentText(currentRole.substring(0, currentText.length + 1));
        setTypeSpeed(150);
      }

      if (!isDeleting && currentText === currentRole) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && currentText === '') {
        setIsDeleting(false);
        setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
      }
    };
    const timer = setTimeout(handleTyping, typeSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentRoleIndex, typeSpeed, roles]);

  return (
    <section id="home" className="min-h-screen bg-black relative overflow-hidden flex items-center">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-spin-slow"></div>
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Name Animation */}
          <div className="mb-8">
            <h1 
              className={`text-6xl md:text-8xl font-black text-white mb-4 transition-all duration-1000 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #60a5fa 50%, #a855f7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 30px rgba(168, 85, 247, 0.3)'
              }}
            >
              ARPIT
            </h1>
            
            {/* Animated Role Text */}
            <div className="h-16 flex items-center justify-center">
              <p 
                className={`text-2xl md:text-3xl text-gray-300 font-light transition-all duration-500 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                I'm a{' '}
                <span 
                  className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-semibold"
                >
                  {currentText}
                  <span className="animate-pulse text-purple-400">|</span>
                </span>
              </p>
            </div>
          </div>

          {/* Description */}
          <p 
            className={`text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed transition-all duration-1000 delay-300 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Passionate about creating innovative web solutions and efficient C programs. 
            I love turning complex problems into simple, beautiful designs.
          </p>

          {/* Compact Animated Buttons */}
          <div 
            className={`flex flex-col sm:flex-row items-center justify-center gap-6 transition-all duration-1000 delay-500 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <a 
              href="#projects" 
              className="group relative px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute inset-0 border-2 border-white rounded-full opacity-0 group-hover:opacity-100 animate-border-glow"></div>
              <span className="relative z-10 flex items-center space-x-2">
                <span>View My Work</span>
              </span>
            </a>
            
            <a 
              href="#contact" 
              className="group relative px-8 py-3 border-2 border-white text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:bg-white hover:text-black"
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center space-x-2">
                <Mail size={18} />
                <span>Get In Touch</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div 
        className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 transition-all duration-1000 delay-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <a 
          href="#about" 
          className="flex flex-col items-center text-gray-400 hover:text-purple-400 transition-colors duration-300 animate-bounce-gentle"
        >
          <span className="text-sm mb-2">Scroll Down</span>
          <ChevronDown size={24} />
        </a>
      </div>
    </section>
  );
};

export default Hero;
```

### src/components/About.tsx
```typescript
import React, { useEffect, useRef, useState } from 'react';
import { GraduationCap, Briefcase, Code2, Award, User, Calendar, MapPin } from 'lucide-react';

const About: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const skills = [
    { name: 'JavaScript', level: 90, color: 'from-yellow-400 to-orange-500' },
    { name: 'React', level: 85, color: 'from-blue-400 to-cyan-500' },
    { name: 'HTML/CSS', level: 95, color: 'from-orange-400 to-red-500' },
    { name: 'Node.js', level: 80, color: 'from-green-400 to-emerald-500' },
    { name: 'C Programming', level: 88, color: 'from-purple-400 to-pink-500' },
    { name: 'Git', level: 85, color: 'from-gray-400 to-gray-600' },
  ];

  const stats = [
    { number: '50+', label: 'Projects Completed', icon: Code2 },
    { number: '2+', label: 'Years Experience', icon: Calendar },
    { number: '15+', label: 'Technologies', icon: Award },
    { number: '100%', label: 'Client Satisfaction', icon: User },
  ];

  return (
    <section ref={sectionRef} id="about" className="py-20 bg-black relative overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-white/5 to-blue-500/5 rounded-full blur-3xl animate-spin-slow"></div>
      </div>

      {/* Floating geometric shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-10 w-4 h-4 bg-blue-400/30 rotate-45 animate-float" style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-1/3 right-20 w-6 h-6 bg-purple-400/30 rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-1/4 left-1/4 w-3 h-3 bg-white/30 rotate-45 animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-1/3 right-1/3 w-5 h-5 bg-purple-400/30 rounded-full animate-float" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Hero Section with Personal Info */}
        <div className="text-center mb-20">
          <h2 
            className={`text-5xl md:text-6xl font-bold text-white mb-6 transition-all duration-1000 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            About{' '}
            <span 
              className={`transition-all duration-1000 delay-200 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{
                background: 'linear-gradient(135deg, #60a5fa 0%, #a855f7 50%, #ffffff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              Me
            </span>
          </h2>
          <div 
            className={`w-32 h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-white mx-auto mb-8 transition-all duration-1000 delay-400 ${
              isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
            }`}
          ></div>
          
          {/* Personal Introduction */}
          <div 
            className={`max-w-4xl mx-auto transition-all duration-1000 delay-600 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            <p className="text-xl text-gray-300 leading-relaxed mb-8">
              I'm a passionate developer who loves creating innovative solutions and turning complex problems 
              into simple, elegant designs. With expertise in both web development and systems programming, 
              I bring a unique perspective to every project.
            </p>
            
            {/* Personal Details Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-blue-400/50 transition-all duration-500 hover:transform hover:scale-105">
                <MapPin className="text-blue-400 mb-3 mx-auto" size={32} />
                <h4 className="text-white font-semibold mb-2">Location</h4>
                <p className="text-gray-400">Mumbai, India</p>
              </div>
              
              <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-purple-400/50 transition-all duration-500 hover:transform hover:scale-105">
                <GraduationCap className="text-purple-400 mb-3 mx-auto" size={32} />
                <h4 className="text-white font-semibold mb-2">Education</h4>
                <p className="text-gray-400">B.Tech CSE</p>
              </div>
              
              <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-white/50 transition-all duration-500 hover:transform hover:scale-105">
                <Briefcase className="text-white mb-3 mx-auto" size={32} />
                <h4 className="text-white font-semibold mb-2">Experience</h4>
                <p className="text-gray-400">2+ Years</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div 
          className={`mb-20 transition-all duration-1000 delay-800 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div 
                key={stat.label}
                className={`text-center group transition-all duration-1000 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${1000 + index * 150}ms` }}
              >
                <div className="bg-black/30 backdrop-blur-sm p-8 rounded-2xl border border-gray-600/30 hover:border-blue-400/50 transition-all duration-500 hover:transform hover:scale-110 group">
                  <stat.icon className="text-blue-400 mb-4 mx-auto group-hover:text-purple-400 transition-colors duration-300" size={40} />
                  <h3 className="text-3xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors duration-300">{stat.number}</h3>
                  <p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors duration-300">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Section with Enhanced Design */}
        <div 
          className={`mb-20 transition-all duration-1000 delay-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold text-white mb-4">Technical Skills</h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Technologies and tools I use to bring ideas to life
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {skills.map((skill, index) => (
                <div 
                  key={skill.name}
                  className={`group transition-all duration-1000 ${
                    isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
                  }`}
                  style={{ transitionDelay: `${1200 + index * 150}ms` }}
                >
                  <div className="bg-black/30 backdrop-blur-sm p-6 rounded-xl border border-gray-600/30 hover:border-blue-400/50 transition-all duration-500 hover:transform hover:scale-105">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-white font-semibold text-lg group-hover:text-blue-400 transition-colors duration-300">{skill.name}</span>
                      <span className="text-gray-400 font-medium group-hover:text-white transition-colors duration-300">{skill.level}%</span>
                    </div>
                    
                    {/* Enhanced Progress Bar */}
                    <div className="relative">
                      <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden">
                        <div 
                          className={`bg-gradient-to-r ${skill.color} h-3 rounded-full transition-all duration-2000 ease-out relative overflow-hidden`}
                          style={{
                            width: isVisible ? `${skill.level}%` : '0%',
                            transitionDelay: `${1400 + index * 150}ms`
                          }}
                        >
                          {/* Shimmer effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 animate-shimmer"></div>
                        </div>
                      </div>
                      
                      {/* Glow effect */}
                      <div 
                        className={`absolute top-0 left-0 w-full h-3 bg-gradient-to-r ${skill.color} rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-sm`}
                        style={{
                          width: isVisible ? `${skill.level}%` : '0%',
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Journey Timeline */}
        <div 
          className={`transition-all duration-1000 delay-1200 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold text-white mb-4">My Journey</h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Key milestones in my development career
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400 rounded-full"></div>
              
              <div className="space-y-12">
                {/* Education */}
                <div className="relative flex items-center">
                  <div className="flex-1 text-right pr-8">
                    <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-blue-400/50 transition-all duration-500 hover:transform hover:scale-105">
                      <h4 className="text-xl font-bold text-white mb-2">Bachelor of Technology</h4>
                      <p className="text-blue-400 font-medium mb-2">Computer Science Engineering</p>
                      <p className="text-gray-400 mb-1">University Name</p>
                      <p className="text-gray-500 text-sm">2020-2024</p>
                    </div>
                  </div>
                  
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-400 rounded-full border-4 border-black"></div>
                  
                  <div className="flex-1 pl-8"></div>
                </div>
                
                {/* Experience 1 */}
                <div className="relative flex items-center">
                  <div className="flex-1 pr-8"></div>
                  
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-purple-400 rounded-full border-4 border-black"></div>
                  
                  <div className="flex-1 pl-8">
                    <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-purple-400/50 transition-all duration-500 hover:transform hover:scale-105">
                      <h4 className="text-xl font-bold text-white mb-2">Frontend Developer Intern</h4>
                      <p className="text-purple-400 font-medium mb-2">Tech Company</p>
                      <p className="text-gray-400 mb-2 text-sm">Jun 2023 - Aug 2023</p>
                      <p className="text-gray-300">Developed responsive web applications using React and modern CSS frameworks.</p>
                    </div>
                  </div>
                </div>
                
                {/* Experience 2 */}
                <div className="relative flex items-center">
                  <div className="flex-1 text-right pr-8">
                    <div className="bg-black/50 backdrop-blur-sm p-6 rounded-xl border border-gray-600/50 hover:border-white/50 transition-all duration-500 hover:transform hover:scale-105">
                      <h4 className="text-xl font-bold text-white mb-2">Freelance Developer</h4>
                      <p className="text-white font-medium mb-2">Self-employed</p>
                      <p className="text-gray-400 mb-2 text-sm">2022 - Present</p>
                      <p className="text-gray-300">Created custom websites and applications for small businesses and startups.</p>
                    </div>
                  </div>
                  
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rounded-full border-4 border-black"></div>
                  
                  <div className="flex-1 pl-8"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
```

### src/components/Projects.tsx
```typescript
import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Github, Eye, Code, Palette, Database } from 'lucide-react';
import { projects } from '../data/projects';

const Projects: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeProject, setActiveProject] = useState(0);
  const [filter, setFilter] = useState<string>('all');
  const sectionRef = useRef<HTMLElement>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!isVisible) return;
      
      const scrollY = window.scrollY;
      const sectionTop = sectionRef.current?.offsetTop || 0;
      const sectionHeight = sectionRef.current?.offsetHeight || 0;
      
      if (scrollY >= sectionTop && scrollY <= sectionTop + sectionHeight) {
        const progress = (scrollY - sectionTop) / (sectionHeight - window.innerHeight);
        const newActiveProject = Math.min(
          Math.floor(progress * filteredProjects.length),
          filteredProjects.length - 1
        );
        setActiveProject(Math.max(0, newActiveProject));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isVisible]);

  const categories = ['all', ...new Set(projects.map(project => project.category))];
  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(project => project.category === filter);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'web': return <Code className="w-5 h-5" />;
      case 'c': return <Database className="w-5 h-5" />;
      case 'design': return <Palette className="w-5 h-5" />;
      default: return <Code className="w-5 h-5" />;
    }
  };

  return (
    <section ref={sectionRef} id="projects" className="relative min-h-screen bg-black overflow-hidden">
      {/* Fixed Background Project Display */}
      <div className="fixed inset-0 z-0">
        {filteredProjects.map((project, index) => (
          <div
            key={project.id}
            className={`absolute inset-0 transition-all duration-1000 ${
              index === activeProject ? 'opacity-30 scale-100' : 'opacity-0 scale-110'
            }`}
          >
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${project.image})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/80" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
          </div>
        ))}
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 min-h-screen">
        {/* Section Header */}
        <div className="pt-20 pb-16 text-center">
          <h2 
            className={`text-6xl md:text-8xl font-black text-white mb-6 transition-all duration-1000 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            MY{' '}
            <span 
              className="bg-gradient-to-r from-blue-400 via-purple-400 to-white bg-clip-text text-transparent"
            >
              PROJECTS
            </span>
          </h2>
          <div 
            className={`w-32 h-1 bg-gradient-to-r from-blue-400 via-purple-400 to-white mx-auto mb-8 transition-all duration-1000 delay-400 ${
              isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
            }`}
          />
          <p 
            className={`text-xl text-gray-300 max-w-2xl mx-auto px-6 transition-all duration-1000 delay-600 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Innovative solutions crafted with passion and precision
          </p>
        </div>

        {/* Filter Buttons */}
        <div 
          className={`flex flex-wrap justify-center gap-4 mb-16 px-6 transition-all duration-1000 delay-300 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          {categories.map((category, index) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`group relative px-8 py-3 font-bold rounded-full overflow-hidden transition-all duration-500 hover:scale-110 ${
                filter === category
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-black/50 backdrop-blur-sm text-gray-300 border border-gray-600 hover:border-blue-400'
              }`}
              style={{ animationDelay: `${500 + index * 100}ms` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                filter === category ? 'opacity-100' : ''
              }`} />
              <div className="relative z-10 flex items-center space-x-2">
                {getCategoryIcon(category)}
                <span>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </span>
              </div>
              <div className="absolute inset-0 border-2 border-blue-400 rounded-full opacity-0 group-hover:opacity-100 animate-pulse" />
            </button>
          ))}
        </div>

        {/* Projects Cards */}
        <div className="px-6 pb-20">
          <div className="max-w-7xl mx-auto space-y-32">
            {filteredProjects.map((project, index) => (
              <div
                key={project.id}
                ref={el => projectRefs.current[index] = el}
                className={`relative transition-all duration-1000 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
                } ${index === activeProject ? 'scale-105' : 'scale-100'}`}
                style={{ transitionDelay: `${800 + index * 200}ms` }}
              >
                <div className={`group relative bg-black/40 backdrop-blur-xl rounded-3xl border transition-all duration-700 hover:scale-105 ${
                  index === activeProject 
                    ? 'border-blue-400 shadow-2xl shadow-blue-500/20' 
                    : 'border-gray-700 hover:border-purple-400'
                }`}>
                  <div className="grid lg:grid-cols-2 gap-8 p-8 lg:p-12">
                    {/* Project Image */}
                    <div className={`relative overflow-hidden rounded-2xl ${index % 2 === 0 ? 'lg:order-1' : 'lg:order-2'}`}>
                      <img 
                        src={project.image} 
                        alt={project.title} 
                        className="w-full h-80 object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      
                      {/* Overlay Actions */}
                      <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
                        <div className="flex space-x-4">
                          {project.liveUrl && (
                            <a 
                              href={project.liveUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="p-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full hover:scale-110 transition-all duration-300 shadow-lg"
                            >
                              <ExternalLink size={24} />
                            </a>
                          )}
                          
                          {project.githubUrl && (
                            <a 
                              href={project.githubUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="p-4 bg-white text-black rounded-full hover:scale-110 transition-all duration-300 shadow-lg"
                            >
                              <Github size={24} />
                            </a>
                          )}
                          
                          <button className="p-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full hover:scale-110 transition-all duration-300 shadow-lg">
                            <Eye size={24} />
                          </button>
                        </div>
                      </div>
                      
                      {/* Category Badge */}
                      <div className="absolute top-4 left-4">
                        <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold rounded-full shadow-lg">
                          {project.category.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Project Info */}
                    <div className={`flex flex-col justify-center ${index % 2 === 0 ? 'lg:order-2' : 'lg:order-1'}`}>
                      <h3 className="text-4xl lg:text-5xl font-black text-white mb-6 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-purple-400 group-hover:bg-clip-text transition-all duration-500">
                        {project.title}
                      </h3>
                      
                      <p className="text-gray-300 text-lg leading-relaxed mb-8">
                        {project.description}
                      </p>
                      
                      {/* Technologies */}
                      <div className="flex flex-wrap gap-3 mb-8">
                        {project.technologies.map((tech, techIndex) => (
                          <span 
                            key={tech}
                            className="px-4 py-2 bg-black/60 border border-gray-600 text-gray-300 text-sm font-medium rounded-full hover:border-blue-400 hover:text-white transition-all duration-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-4">
                        {project.liveUrl && (
                          <a 
                            href={project.liveUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group relative px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold rounded-full overflow-hidden transition-all duration-300 hover:scale-105"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="absolute inset-0 border-2 border-white rounded-full opacity-0 group-hover:opacity-100 animate-pulse" />
                            <span className="relative z-10 flex items-center space-x-2">
                              <ExternalLink size={18} />
                              <span>Live Demo</span>
                            </span>
                          </a>
                        )}
                        
                        {project.githubUrl && (
                          <a 
                            href={project.githubUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group relative px-8 py-3 border-2 border-white text-white font-bold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:bg-white hover:text-black"
                          >
                            <span className="relative z-10 flex items-center space-x-2">
                              <Github size={18} />
                              <span>View Code</span>
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
```

### src/components/Contact.tsx
```typescript
import React, { useState, useEffect, useRef } from 'react';
import { Send, Mail, MapPin, Phone, Github, Linkedin, Twitter } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const Contact: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      
      setTimeout(() => setSubmitStatus(null), 5000);
    }, 1500);
  };

  return (
    <section ref={sectionRef} id="contact" className="py-20 bg-black relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 
            className={`text-5xl md:text-6xl font-bold text-white mb-6 transition-all duration-1000 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Get In{' '}
            <span 
              className={`transition-all duration-1000 delay-200 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{
                background: 'linear-gradient(135deg, #60a5fa 0%, #a855f7 50%, #ffffff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              Touch
            </span>
          </h2>
          <div 
            className={`w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-8 transition-all duration-1000 delay-400 ${
              isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
            }`}
          ></div>
          <p 
            className={`text-xl text-gray-400 max-w-2xl mx-auto transition-all duration-1000 delay-600 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
          >
            Let's discuss your next project or just say hello
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-5 gap-12">
          {/* Contact Info */}
          <div 
            className={`md:col-span-2 transition-all duration-1000 delay-300 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
            }`}
          >
            <h3 className="text-2xl font-bold text-white mb-8">Contact Information</h3>
            
            <div className="space-y-6">
              <div className="flex items-center group">
                <div className="mr-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg group-hover:from-purple-500 group-hover:to-blue-500 transition-all duration-300">
                  <Mail className="text-white" size={24} />
                </div>
                <div>
                  <h4 className="text-gray-400 text-sm uppercase tracking-wide">Email</h4>
                  <a href="mailto:arpit@example.com" className="text-white hover:text-purple-400 transition-colors duration-300">
                    arpit@example.com
                  </a>
                </div>
              </div>
              
              <div className="flex items-center group">
                <div className="mr-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg group-hover:from-purple-500 group-hover:to-blue-500 transition-all duration-300">
                  <MapPin className="text-white" size={24} />
                </div>
                <div>
                  <h4 className="text-gray-400 text-sm uppercase tracking-wide">Location</h4>
                  <p className="text-white">Mumbai, India</p>
                </div>
              </div>
              
              <div className="flex items-center group">
                <div className="mr-4 p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg group-hover:from-purple-500 group-hover:to-blue-500 transition-all duration-300">
                  <Phone className="text-white" size={24} />
                </div>
                <div>
                  <h4 className="text-gray-400 text-sm uppercase tracking-wide">Phone</h4>
                  <a href="tel:+919876543210" className="text-white hover:text-purple-400 transition-colors duration-300">
                    +91 98765 43210
                  </a>
                </div>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="mt-12">
              <h4 className="text-gray-400 text-sm uppercase tracking-wide mb-4">Follow Me</h4>
              <div className="flex space-x-4">
                {[
                  { icon: Github, href: '#', label: 'GitHub' },
                  { icon: Linkedin, href: '#', label: 'LinkedIn' },
                  { icon: Twitter, href: '#', label: 'Twitter' },
                ].map(({ icon: Icon, href, label }) => (
                  <a 
                    key={label}
                    href={href} 
                    className="w-12 h-12 bg-black border border-gray-600 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 hover:text-white hover:border-transparent transition-all duration-300 hover:scale-110"
                    aria-label={label}
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>
          </div>
          
          {/* Contact Form */}
          <div 
            className={`md:col-span-3 transition-all duration-1000 delay-500 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
            }`}
          >
            <h3 className="text-2xl font-bold text-white mb-8">Send Message</h3>
            
            {submitStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-600/20 border border-green-600/50 text-green-400 rounded-lg">
                Your message has been sent successfully! I'll get back to you soon.
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-gray-400 text-sm mb-2">Name</label>
                  <input 
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors duration-300"
                    placeholder="Your Name"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-gray-400 text-sm mb-2">Email</label>
                  <input 
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors duration-300"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="subject" className="block text-gray-400 text-sm mb-2">Subject</label>
                <input 
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors duration-300"
                  placeholder="Project Discussion"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="message" className="block text-gray-400 text-sm mb-2">Message</label>
                <textarea 
                  id="message"
                  name="message"
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors duration-300 resize-none"
                  placeholder="Tell me about your project..."
                  required
                ></textarea>
              </div>
              
              <button 
                type="submit"
                disabled={isSubmitting}
                className="group relative px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute inset-0 border-2 border-white rounded-full opacity-0 group-hover:opacity-100 animate-border-glow"></div>
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white relative z-10" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="relative z-10">Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} className="relative z-10" />
                    <span className="relative z-10">Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
```

### src/components/Footer.tsx
```typescript
import React from 'react';
import { Github, Linkedin, Twitter, Mail, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-black border-t border-white/10 text-white py-16 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-white/3 rounded-full blur-3xl animate-float"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-8 md:mb-0 text-center md:text-left">
            <a href="#home" className="text-4xl font-black mb-6 block hover:text-gray-300 transition-colors duration-300 tracking-wider">
              ARPIT
            </a>
            <p className="text-gray-400 max-w-md text-lg leading-relaxed">
              Creating digital experiences through innovative design and clean code. 
              Passionate about pushing the boundaries of web development.
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-end">
            <div className="flex space-x-6 mb-6">
              <a 
                href="#" 
                className="w-14 h-14 border-2 border-white/20 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black hover:border-white transition-all duration-500 hover:scale-125 hover:rotate-12"
                aria-label="GitHub"
              >
                <Github size={24} />
              </a>
              <a 
                href="#" 
                className="w-14 h-14 border-2 border-white/20 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black hover:border-white transition-all duration-500 hover:scale-125 hover:rotate-12"
                aria-label="LinkedIn"
              >
                <Linkedin size={24} />
              </a>
              <a 
                href="#" 
                className="w-14 h-14 border-2 border-white/20 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black hover:border-white transition-all duration-500 hover:scale-125 hover:rotate-12"
                aria-label="Twitter"
              >
                <Twitter size={24} />
              </a>
              <a 
                href="mailto:arpit@example.com" 
                className="w-14 h-14 border-2 border-white/20 flex items-center justify-center text-gray-400 hover:bg-white hover:text-black hover:border-white transition-all duration-500 hover:scale-125 hover:rotate-12"
                aria-label="Email"
              >
                <Mail size={24} />
              </a>
            </div>
            
            <p className="text-gray-500 text-sm flex items-center">
              Made with <Heart size={16} className="mx-2 text-red-500 animate-pulse" /> by Arpit &copy; {currentYear}
            </p>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-white/10 text-center">
          <div className="flex flex-col md:flex-row justify-center space-y-4 md:space-y-0 md:space-x-12">
            <a href="#home" className="text-gray-400 hover:text-white transition-colors duration-300 text-lg font-medium">Home</a>
            <a href="#about" className="text-gray-400 hover:text-white transition-colors duration-300 text-lg font-medium">About</a>
            <a href="#projects" className="text-gray-400 hover:text-white transition-colors duration-300 text-lg font-medium">Projects</a>
            <a href="#contact" className="text-gray-400 hover:text-white transition-colors duration-300 text-lg font-medium">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
```

---

## 📁 UI COMPONENTS

### src/components/ui/ProjectCard.tsx
```typescript
import React from 'react';
import { ExternalLink, Github, Eye } from 'lucide-react';
import { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
  index: number;
  isVisible: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, index, isVisible }) => {
  const delay = 200 + (index * 150);

  return (
    <div 
      className={`group relative bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-blue-400 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="relative overflow-hidden">
        {/* Project Image */}
        <img 
          src={project.image} 
          alt={project.title} 
          className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 delay-200 transform translate-y-4 group-hover:translate-y-0">
            <div className="flex space-x-4">
              {project.liveUrl && (
                <a 
                  href={project.liveUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-all duration-300 hover:scale-110"
                  aria-label="Live Demo"
                >
                  <ExternalLink size={20} />
                </a>
              )}
              
              {project.githubUrl && (
                <a 
                  href={project.githubUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all duration-300 hover:scale-110"
                  aria-label="GitHub Repository"
                >
                  <Github size={20} />
                </a>
              )}
              
              <button className="p-3 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-all duration-300 hover:scale-110">
                <Eye size={20} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Category Badge */}
        <span className="absolute top-4 left-4 px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full">
          {project.category}
        </span>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors duration-300">
          {project.title}
        </h3>
        
        <p className="text-gray-400 mb-4 line-clamp-3">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech, techIndex) => (
            <span 
              key={tech}
              className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full border border-gray-600 hover:border-blue-400 transition-colors duration-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
```

### src/components/ui/SkillCard.tsx
```typescript
import React from 'react';
import { Skill } from '../../types';

interface SkillCardProps {
  skill: Skill;
  index: number;
  categoryIndex: number;
}

const SkillCard: React.FC<SkillCardProps> = ({ skill, index, categoryIndex }) => {
  // Calculate delay for staggered animation
  const delay = 100 + (categoryIndex * 200) + (index * 100);

  return (
    <div 
      className="bg-white dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300"
      style={{
        opacity: 0,
        transform: 'translateY(20px)',
        animation: `fadeInUp 0.5s ease-out ${delay}ms forwards`
      }}
    >
      <div className="flex flex-col items-center text-center">
        <div className="w-12 h-12 flex items-center justify-center mb-3 text-blue-600 dark:text-blue-400">
          {skill.icon ? (
            <img src={skill.icon} alt={skill.name} className="w-full h-full object-contain" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <span className="text-lg font-bold">{skill.name.charAt(0)}</span>
            </div>
          )}
        </div>
        
        <h3 className="text-gray-900 dark:text-white font-medium">
          {skill.name}
        </h3>
        
        {/* Skill level indicator */}
        {skill.level && (
          <div className="w-full mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div 
              className="bg-blue-600 dark:bg-blue-400 h-1.5 rounded-full"
              style={{
                width: `${skill.level}%`,
                animation: `growWidth 1s ease-out ${delay}ms forwards`
              }}
            ></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillCard;
```

---

## 📁 DATA

### src/data/projects.ts
```typescript
import { Project } from '../types';

export const projects: Project[] = [
  {
    id: 1,
    title: 'E-Commerce Platform',
    description: 'A modern e-commerce platform built with React and Node.js featuring user authentication, product management, shopping cart, and secure payment integration.',
    image: 'https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'web',
    technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    liveUrl: '#',
    githubUrl: '#',
  },
  {
    id: 2,
    title: 'Task Management App',
    description: 'A collaborative task management application with real-time updates, team collaboration features, and intuitive drag-and-drop interface.',
    image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'web',
    technologies: ['React', 'Firebase', 'Material-UI', 'Socket.io'],
    liveUrl: '#',
    githubUrl: '#',
  },
  {
    id: 3,
    title: 'Weather Dashboard',
    description: 'A responsive weather dashboard that provides real-time weather data, forecasts, and interactive maps with beautiful data visualizations.',
    image: 'https://images.pexels.com/photos/1118873/pexels-photo-1118873.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'web',
    technologies: ['JavaScript', 'Chart.js', 'Weather API', 'CSS3'],
    liveUrl: '#',
    githubUrl: '#',
  },
  {
    id: 4,
    title: 'Memory Allocator',
    description: 'A custom memory allocator implemented in C with optimized allocation strategies, garbage collection, and memory leak detection.',
    image: 'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'c',
    technologies: ['C', 'Data Structures', 'Algorithms', 'Memory Management'],
    githubUrl: '#',
  },
  {
    id: 5,
    title: 'File System Implementation',
    description: 'A complete file system implementation in C featuring directory structures, file operations, and efficient storage management.',
    image: 'https://images.pexels.com/photos/4497195/pexels-photo-4497195.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'c',
    technologies: ['C', 'File Systems', 'Operating Systems', 'Low-level Programming'],
    githubUrl: '#',
  },
  {
    id: 6,
    title: 'Portfolio Website',
    description: 'A responsive portfolio website showcasing modern design principles with smooth animations and optimized performance.',
    image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'web',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    liveUrl: '#',
    githubUrl: '#',
  },
];
```

### src/data/skills.ts
```typescript
import { Skill } from '../types';

interface SkillCategories {
  [key: string]: Skill[];
}

export const skills: SkillCategories = {
  'Frontend Development': [
    {
      name: 'HTML',
      level: 90,
    },
    {
      name: 'CSS',
      level: 85,
    },
    {
      name: 'JavaScript',
      level: 85,
    },
    {
      name: 'React',
      level: 80,
    },
    {
      name: 'Tailwind CSS',
      level: 85,
    },
  ],
  'Backend Development': [
    {
      name: 'Node.js',
      level: 75,
    },
    {
      name: 'Express',
      level: 70,
    },
    {
      name: 'MongoDB',
      level: 65,
    },
    {
      name: 'REST APIs',
      level: 80,
    },
  ],
  'Programming Languages': [
    {
      name: 'C',
      level: 90,
    },
    {
      name: 'JavaScript',
      level: 85,
    },
    {
      name: 'Python',
      level: 60,
    },
    {
      name: 'TypeScript',
      level: 75,
    },
  ],
  'Tools & Others': [
    {
      name: 'Git',
      level: 85,
    },
    {
      name: 'VS Code',
      level: 90,
    },
    {
      name: 'Figma',
      level: 70,
    },
    {
      name: 'Responsive Design',
      level: 85,
    },
  ],
};
```

---

## 📁 TYPES

### src/types/index.ts
```typescript
export interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  category: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface Skill {
  name: string;
  level?: number;
  icon?: string;
}
```

---

## 📁 STYLES

### src/styles/animations.css
```css
/* Enhanced animations for dark portfolio */

html {
  scroll-behavior: smooth;
}

/* Shimmer animation for progress bars */
@keyframes shimmer {
  0% {
    transform: translateX(-100%) skewX(-12deg);
  }
  100% {
    transform: translateX(200%) skewX(-12deg);
  }
}

.animate-shimmer {
  animation: shimmer 2s infinite;
}

/* Text slide in animation */
@keyframes textSlideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Border glow animation */
@keyframes border-glow {
  0%, 100% {
    box-shadow: 0 0 5px rgba(59, 130, 246, 0.5);
  }
  50% {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.8), 0 0 30px rgba(59, 130, 246, 0.6);
  }
}

/* Border pulse animation */
@keyframes border-pulse {
  0%, 100% {
    border-color: rgba(59, 130, 246, 0.5);
  }
  50% {
    border-color: rgba(59, 130, 246, 1);
  }
}

/* Gentle bounce animation */
@keyframes bounce-gentle {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

/* Slow spin animation */
@keyframes spin-slow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Float animation */
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

/* Pulse slow animation */
@keyframes pulse-slow {
  0%, 100% {
    opacity: 0.4;
  }
  50% {
    opacity: 0.8;
  }
}

/* Grid pattern background */
.bg-grid-pattern {
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
}

/* Apply animations */
.animate-bounce-gentle {
  animation: bounce-gentle 3s infinite;
}

.animate-spin-slow {
  animation: spin-slow 20s linear infinite;
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-pulse-slow {
  animation: pulse-slow 4s ease-in-out infinite;
}

.animate-border-glow {
  animation: border-glow 2s ease-in-out infinite;
}

.animate-border-pulse {
  animation: border-pulse 2s ease-in-out infinite;
}

.animate-text-slide-in {
  animation: textSlideIn 0.5s ease-out;
}

/* Line clamp utility */
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #1f2937;
}

::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

/* Selection */
::selection {
  background-color: #3b82f6;
  color: white;
}

/* Focus styles */
button:focus,
input:focus,
textarea:focus,
a:focus {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Smooth transitions */
* {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* Hover effects */
.hover-lift {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

/* Backdrop blur enhancement */
.backdrop-blur-xl {
  backdrop-filter: blur(24px);
}

/* Gradient text utility */
.gradient-text {
  background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Enhanced button styles */
.btn-animated {
  position: relative;
  overflow: hidden;
}

.btn-animated::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.btn-animated:hover::before {
  left: 100%;
}

/* Stagger delays */
.stagger-1 { animation-delay: 0.1s; }
.stagger-2 { animation-delay: 0.2s; }
.stagger-3 { animation-delay: 0.3s; }
.stagger-4 { animation-delay: 0.4s; }
.stagger-5 { animation-delay: 0.5s; }

/* Loading animation */
@keyframes loading {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.animate-loading {
  animation: loading 1s linear infinite;
}

/* Fade animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

.animate-fade-in-up {
  animation: fadeInUp 0.6s ease-out;
}

.animate-fade-in-left {
  animation: fadeInLeft 0.6s ease-out;
}

.animate-fade-in-right {
  animation: fadeInRight 0.6s ease-out;
}

/* Enhanced glow effects */
.glow-blue {
  box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
}

.glow-purple {
  box-shadow: 0 0 20px rgba(147, 51, 234, 0.3);
}

.text-glow {
  text-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
}

/* Responsive animations */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 📁 TYPESCRIPT CONFIG

### tsconfig.json
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### tsconfig.app.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

### tsconfig.node.json
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

---

## 🚀 GETTING STARTED

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Preview
```bash
npm run preview
```

---

## 📝 FEATURES

- ✨ Modern React 18 with TypeScript
- 🎨 Tailwind CSS for styling
- 🌟 Smooth animations and transitions
- 📱 Fully responsive design
- 🎯 Intersection Observer for scroll animations
- 🔥 Hot module replacement
- 📦 Optimized build with Vite
- 🎭 Dark theme portfolio
- 🚀 Production-ready code structure

---

## 📂 KEY COMPONENTS

1. **Header** - Navigation with scroll effects
2. **Hero** - Animated landing section with typewriter effect
3. **About** - Personal info, stats, skills, and timeline
4. **Projects** - Filterable project showcase with background effects
5. **Contact** - Contact form with social links
6. **Footer** - Social links and navigation

---

This complete code structure gives you everything needed to run and customize your portfolio website!