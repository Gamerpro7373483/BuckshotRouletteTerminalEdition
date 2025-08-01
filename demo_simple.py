#!/usr/bin/env python3
"""
BUCKSHOT ROULETTE - DEMO SEMPLICE
Test delle funzionalità base
"""

import time

def demo_ascii():
    print("""
🔫 BUCKSHOT ROULETTE - TERMINAL EDITION

██████╗ ██╗   ██╗ ██████╗██╗  ██╗███████╗██╗  ██╗ ██████╗ ████████╗
██╔══██╗██║   ██║██╔════╝██║ ██╔╝██╔════╝██║  ██║██╔═══██╗╚══██╔══╝
██████╔╝██║   ██║██║     █████╔╝ ███████╗███████║██║   ██║   ██║   
██╔══██╗██║   ██║██║     ██╔═██╗ ╚════██║██╔══██║██║   ██║   ██║   
██████╔╝╚██████╔╝╚██████╗██║  ██╗███████║██║  ██║╚██████╔╝   ██║   
╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝    ╚═╝   

    ╔══════════════════════════════════════╗
    ║                                      ║
    ║        🕯️              🕯️              ║
    ║                                      ║
    ║              🔫                      ║
    ║        ________________              ║
    ║       |                |             ║
    ║       |   BUCKSHOT     |             ║
    ║       |   ROULETTE     |             ║
    ║       |________________|             ║
    ║                                      ║
    ║        🕯️              🕯️              ║
    ║                                      ║
    ╚══════════════════════════════════════╝
    """)

def demo_features():
    print("🎮 CARATTERISTICHE PRINCIPALI:")
    print("  ✅ Gioco completo da terminale")
    print("  ✅ Supporto Windows CMD, Linux, macOS")
    print("  ✅ ASCII Art immersivo")
    print("  ✅ 6 vite per giocatore")
    print("  ✅ 5 oggetti speciali")
    print("  ✅ 3 round progressivi")
    print("  ✅ AI intelligente")
    print()
    
    print("🎒 OGGETTI DISPONIBILI:")
    print("  🔍 Lente d'ingrandimento - Rivela prossimo colpo")
    print("  🚬 Sigarette - Recupera 1 vita")
    print("  ⛓️  Manette - AI salta turno")
    print("  🪚 Sega - Danno doppio")
    print("  🍺 Birra - Espelle colpo attuale")
    print()

def demo_gameplay():
    print("⚔️ SIMULAZIONE GAMEPLAY:")
    print()
    
    scenarios = [
        ("GIOCATORE: ❤️❤️❤️❤️❤️❤️ | AI: 💙💙💙💙💙💙", "Stato iniziale"),
        ("🎯 Giocatore spara al nemico...", "Azione del giocatore"),
        ("💥 BOOM! Colpo letale!", "Risultato"),
        ("GIOCATORE: ❤️❤️❤️❤️❤️❤️ | AI: 💙💙💙💙💙", "AI perde 1 vita"),
        ("🤖 AI spara a se stesso...", "Turno AI"),
        ("*CLICK* 💨 Salva! AI continua", "Colpo salvo"),
        ("🔍 Giocatore usa lente d'ingrandimento", "Uso oggetto"),
        ("Prossimo colpo: 🔴 LETALE", "Informazione rivelata"),
    ]
    
    for scenario, description in scenarios:
        print(f"  {scenario}")
        print(f"     └─ {description}")
        time.sleep(1)
    print()

def main():
    print("="*60)
    print("🎮 BUCKSHOT ROULETTE - DEMO TERMINALE")
    print("="*60)
    print()
    
    try:
        demo_ascii()
        time.sleep(2)
        demo_features()
        time.sleep(2)
        demo_gameplay()
        
        print("="*60)
        print("✅ DEMO COMPLETATA!")
        print("="*60)
        print()
        print("🚀 Per giocare: python buckshot_roulette.py")
        print("📖 Documentazione: TERMINAL_README.md")
        print("⚡ Installazione rapida: ./install.sh (Linux) o install.bat (Windows)")
        
    except KeyboardInterrupt:
        print("\n⚠️ Demo interrotta")

if __name__ == "__main__":
    main()