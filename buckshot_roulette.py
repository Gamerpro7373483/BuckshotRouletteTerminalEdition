#!/usr/bin/env python3
"""
BUCKSHOT ROULETTE - TERMINAL EDITION
Versione nativa per Windows CMD e Linux Terminal

Requisiti:
pip install colorama keyboard

Uso:
python buckshot_roulette.py
"""

import os
import sys
import time
import random
import threading
from typing import Dict, List, Optional, Tuple

# Cross-platform imports
try:
    from colorama import init, Fore, Back, Style
    init()  # Initialize colorama for Windows
    COLORS_AVAILABLE = True
except ImportError:
    COLORS_AVAILABLE = False
    # Fallback color class
    class Fore:
        RED = YELLOW = GREEN = BLUE = CYAN = MAGENTA = WHITE = RESET = ""
    class Back:
        BLACK = RED = GREEN = YELLOW = BLUE = MAGENTA = CYAN = WHITE = RESET = ""
    class Style:
        DIM = NORMAL = BRIGHT = RESET_ALL = ""

try:
    import keyboard
    KEYBOARD_AVAILABLE = True
except ImportError:
    KEYBOARD_AVAILABLE = False

# Cross-platform clear screen
def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

# Cross-platform get terminal size
def get_terminal_size():
    try:
        columns, rows = os.get_terminal_size()
        return columns, rows
    except:
        return 80, 24

class BuckshotRouletteGame:
    def __init__(self):
        self.player_lives = 6
        self.ai_lives = 6
        self.current_round = 1
        self.score = 0
        self.current_player = 'player'
        self.shell_sequence = []
        self.current_shell_index = 0
        self.items = {
            'magnifier': 0,
            'cigarettes': 0,
            'handcuffs': 0,
            'saw': 0,
            'beer': 0
        }
        self.saw_active = False
        self.handcuffs_active = False
        self.game_running = True
        
    def print_colored(self, text: str, color: str = Fore.WHITE, style: str = Style.NORMAL):
        """Print colored text with fallback"""
        if COLORS_AVAILABLE:
            print(f"{style}{color}{text}{Style.RESET_ALL}")
        else:
            print(text)
    
    def print_center(self, text: str, color: str = Fore.WHITE, style: str = Style.NORMAL):
        """Print centered text"""
        width, _ = get_terminal_size()
        lines = text.split('\n')
        for line in lines:
            padding = (width - len(line)) // 2
            centered_line = ' ' * padding + line
            self.print_colored(centered_line, color, style)
    
    def type_text(self, text: str, delay: float = 0.03, color: str = Fore.GREEN):
        """Simulate typing effect"""
        if COLORS_AVAILABLE:
            print(f"{color}", end='', flush=True)
        
        for char in text:
            print(char, end='', flush=True)
            time.sleep(delay)
        
        if COLORS_AVAILABLE:
            print(f"{Style.RESET_ALL}")
        else:
            print()
    
    def get_ascii_logo(self) -> str:
        return f"""{Fore.RED}
██████╗ ██╗   ██╗ ██████╗██╗  ██╗███████╗██╗  ██╗ ██████╗ ████████╗
██╔══██╗██║   ██║██╔════╝██║ ██╔╝██╔════╝██║  ██║██╔═══██╗╚══██╔══╝
██████╔╝██║   ██║██║     █████╔╝ ███████╗███████║██║   ██║   ██║   
██╔══██╗██║   ██║██║     ██╔═██╗ ╚════██║██╔══██║██║   ██║   ██║   
██████╔╝╚██████╔╝╚██████╗██║  ██╗███████║██║  ██║╚██████╔╝   ██║   
╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝    ╚═╝   

██████╗  ██████╗ ██╗   ██╗██╗     ███████╗████████╗████████╗███████╗
██╔══██╗██╔═══██╗██║   ██║██║     ██╔════╝╚══██╔══╝╚══██╔══╝██╔════╝
██████╔╝██║   ██║██║   ██║██║     █████╗     ██║      ██║   █████╗  
██╔══██╗██║   ██║██║   ██║██║     ██╔══╝     ██║      ██║   ██╔══╝  
██║  ██║╚██████╔╝╚██████╔╝███████╗███████╗   ██║      ██║   ███████╗
╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚══════╝╚══════╝   ╚═╝      ╚═╝   ╚══════╝{Style.RESET_ALL}
        """
    
    def get_ascii_table(self) -> str:
        return f"""{Fore.YELLOW}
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
    ╚══════════════════════════════════════╝{Style.RESET_ALL}
        """
    
    def get_death_animation(self) -> str:
        return f"""{Fore.RED}
    💀💀💀💀💀💀💀💀💀💀💀💀💀💀💀
    💀                           💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀                           💀
    💀💀💀💀💀💀💀💀💀💀💀💀💀💀💀
    
         💀 GAME OVER 💀
         
      IL BUIO TI AVVOLGE...{Style.RESET_ALL}
        """
    
    def generate_round_data(self, round_num: int):
        """Generate shell sequence and items for round"""
        total_shells = min(2 + round_num, 8)
        live_shells = max(1, min(total_shells - 1, round(total_shells * (0.4 + round_num * 0.1))))
        blank_shells = total_shells - live_shells
        
        # Generate shell sequence
        sequence = ['live'] * live_shells + ['blank'] * blank_shells
        random.shuffle(sequence)
        self.shell_sequence = sequence
        self.current_shell_index = 0
        
        # Distribute items
        self.items = {
            'magnifier': min(round_num, 2),
            'cigarettes': 1 if round_num >= 2 else 0,
            'handcuffs': 1 if round_num >= 2 else 0,
            'saw': 1 if round_num >= 3 else 0,
            'beer': 1 if round_num >= 3 else 0
        }
        
        return total_shells, live_shells, blank_shells
    
    def show_status(self):
        """Display current game status"""
        clear_screen()
        self.print_center(f"=== BUCKSHOT ROULETTE - TERMINAL EDITION ===", Fore.RED, Style.BRIGHT)
        print()
        
        # Lives display
        player_hearts = '❤️ ' * self.player_lives
        ai_hearts = '💙 ' * self.ai_lives
        self.print_colored(f"GIOCATORE: {player_hearts} ({self.player_lives} vite)", Fore.GREEN)
        self.print_colored(f"AI:        {ai_hearts} ({self.ai_lives} vite)", Fore.BLUE)
        print()
        
        # Round and score
        self.print_colored(f"ROUND: {self.current_round} | SCORE: {self.score}", Fore.YELLOW)
        print()
        
        # Shell info
        remaining = len(self.shell_sequence) - self.current_shell_index
        self.print_colored(f"COLPI RIMASTI: {remaining}", Fore.CYAN)
        
        # Items
        if any(count > 0 for count in self.items.values()):
            self.print_colored("OGGETTI DISPONIBILI:", Fore.MAGENTA)
            for item, count in self.items.items():
                if count > 0:
                    icons = {'magnifier': '🔍', 'cigarettes': '🚬', 'handcuffs': '⛓️', 'saw': '🪚', 'beer': '🍺'}
                    names = {'magnifier': 'Lente', 'cigarettes': 'Sigarette', 'handcuffs': 'Manette', 'saw': 'Sega', 'beer': 'Birra'}
                    print(f"  {icons.get(item, '❓')} {names.get(item, item)}: {count}")
        
        # Special states
        if self.saw_active:
            self.print_colored("🪚 SEGA ATTIVA! Prossimo colpo: DANNO DOPPIO", Fore.RED, Style.BRIGHT)
        if self.handcuffs_active:
            self.print_colored("⛓️ NEMICO AMMANETTATO! Salterà il turno", Fore.YELLOW, Style.BRIGHT)
        
        print()
    
    def get_current_shell(self) -> str:
        """Get current shell type"""
        if self.current_shell_index < len(self.shell_sequence):
            return self.shell_sequence[self.current_shell_index]
        return 'empty'
    
    def shoot_action(self, target: str) -> Tuple[str, int]:
        """Execute shooting action"""
        shell_type = self.get_current_shell()
        damage = 2 if self.saw_active else 1
        self.saw_active = False  # Reset saw after use
        self.current_shell_index += 1
        
        if shell_type == 'live':
            if target == 'self':
                self.player_lives = max(0, self.player_lives - damage)
            else:  # opponent
                self.ai_lives = max(0, self.ai_lives - damage)
            return 'live', damage
        else:  # blank
            return 'blank', 0
    
    def use_item(self, item_type: str) -> str:
        """Use an item"""
        if self.items[item_type] <= 0:
            return "Non hai questo oggetto!"
        
        self.items[item_type] -= 1
        
        if item_type == 'magnifier':
            next_shell = self.get_current_shell()
            if next_shell == 'live':
                return "🔍 LENTE: Il prossimo colpo è LETALE! 🔴"
            elif next_shell == 'blank':
                return "🔍 LENTE: Il prossimo colpo è SALVA! ⚪"
            else:
                return "🔍 LENTE: Camera vuota!"
        
        elif item_type == 'cigarettes':
            self.player_lives = min(6, self.player_lives + 1)
            return "🚬 SIGARETTE: +1 vita recuperata!"
        
        elif item_type == 'handcuffs':
            self.handcuffs_active = True
            return "⛓️ MANETTE: Il nemico salterà il prossimo turno!"
        
        elif item_type == 'saw':
            self.saw_active = True
            return "🪚 SEGA: Il prossimo colpo farà DANNO DOPPIO!"
        
        elif item_type == 'beer':
            if len(self.shell_sequence) > self.current_shell_index:
                removed = self.shell_sequence.pop(self.current_shell_index)
                return f"🍺 BIRRA: Hai espulso un colpo {removed}!"
            return "🍺 BIRRA: Camera già vuota!"
        
        return "Oggetto usato!"
    
    def ai_turn(self):
        """AI decision making"""
        if self.handcuffs_active:
            self.handcuffs_active = False
            self.type_text("🤖 AI: Sono ammanettato! Salto il turno...", 0.05, Fore.BLUE)
            time.sleep(2)
            self.current_player = 'player'
            return
        
        self.type_text("🤖 AI sta pensando...", 0.1, Fore.BLUE)
        time.sleep(2)
        
        # Simple AI logic
        actions = ['shoot_self', 'shoot_opponent']
        action = random.choice(actions)
        
        if action == 'shoot_self':
            self.type_text("🤖 AI si spara...", 0.05, Fore.BLUE)
            result, damage = self.shoot_action('self')
            
            if result == 'blank':
                self.type_text("*CLICK* 💨 L'AI ha avuto fortuna! Continua...", 0.03, Fore.CYAN)
                # AI continues
            else:  # live
                damage_text = f"(-{damage} vite)" if damage > 1 else f"(-{damage} vita)"
                if self.ai_lives <= 0:
                    self.type_text(f"💥 BOOM! {damage_text} L'AI si è ucciso!", 0.03, Fore.GREEN)
                    self.score += 100 * self.current_round
                    return self.next_round()
                else:
                    self.type_text(f"💥 BOOM! {damage_text} L'AI è ferito ma vivo!", 0.03, Fore.YELLOW)
                    self.current_player = 'player'
        
        else:  # shoot_opponent
            self.type_text("🤖 AI ti spara...", 0.05, Fore.BLUE)
            result, damage = self.shoot_action('opponent')
            
            if result == 'blank':
                self.type_text("*CLICK* 💨 Sei stato fortunato!", 0.03, Fore.CYAN)
                self.current_player = 'player'
            else:  # live
                damage_text = f"(-{damage} vite)" if damage > 1 else f"(-{damage} vita)"
                if self.player_lives <= 0:
                    self.type_text(f"💥 BOOM! {damage_text} Sei morto!", 0.03, Fore.RED)
                    return self.game_over()
                else:
                    self.type_text(f"💥 BOOM! {damage_text} Sei ferito ma vivo!", 0.03, Fore.YELLOW)
                    self.current_player = 'player'
    
    def next_round(self):
        """Advance to next round"""
        self.current_round += 1
        if self.current_round > 3:
            self.victory()
            return
        
        self.type_text(f"\n🔄 ROUND {self.current_round} 🔄", 0.05, Fore.YELLOW)
        time.sleep(1)
        
        # Reset for new round
        self.player_lives = 6
        self.ai_lives = 6
        self.current_player = 'player'
        self.saw_active = False
        self.handcuffs_active = False
        
        total, live, blank = self.generate_round_data(self.current_round)
        self.type_text(f"Fucile ricaricato: {total} colpi ({live} letali, {blank} salve)", 0.03, Fore.CYAN)
        time.sleep(2)
    
    def victory(self):
        """Player wins all rounds"""
        clear_screen()
        self.print_center("🏆 VITTORIA TOTALE! 🏆", Fore.YELLOW, Style.BRIGHT)
        self.print_center(f"Hai completato tutti i round!", Fore.GREEN)
        self.print_center(f"Punteggio finale: {self.score}", Fore.CYAN)
        time.sleep(5)
        self.game_running = False
    
    def game_over(self):
        """Player dies"""
        clear_screen()
        self.print_center(self.get_death_animation())
        self.print_center(f"Punteggio finale: {self.score}", Fore.CYAN)
        time.sleep(5)
        self.game_running = False
    
    def show_menu(self):
        """Show main menu"""
        clear_screen()
        self.print_center(self.get_ascii_logo())
        self.print_center("VERSIONE TERMINALE", Fore.WHITE, Style.BRIGHT)
        self.print_center("Gioco di sopravvivenza psicologica", Fore.CYAN)
        print()
        
        self.print_colored("⚠️  ATTENZIONE  ⚠️", Fore.YELLOW, Style.BRIGHT)
        print("Questo è un gioco di roulette russa con fucile a canna mozza.")
        print("Userai colpi letali e salve per sopravvivere contro un avversario AI.")
        print("La tensione è reale. Sei pronto?")
        print()
        
        self.print_colored("🎯 OBIETTIVO: Sopravvivi a 3 round contro l'AI", Fore.YELLOW)
        self.print_colored("🔫 MECCANICHE: Fucile con colpi letali (🔴) e salve (⚪)", Fore.YELLOW)
        self.print_colored("🎒 OGGETTI: Lente, sigarette, manette, sega, birra", Fore.YELLOW)
        self.print_colored("💀 RISCHIO: Ogni colpo letale toglie 1-2 vite", Fore.YELLOW)
        print()
        
        input("Premi INVIO per iniziare la partita...")
    
    def player_turn(self):
        """Handle player turn"""
        while self.current_player == 'player' and self.game_running:
            self.show_status()
            
            if len(self.shell_sequence) <= self.current_shell_index:
                self.type_text("Camera vuota! Fine round...", 0.03, Fore.YELLOW)
                time.sleep(2)
                return self.next_round()
            
            self.print_colored("Il tuo turno! Scegli un'azione:", Fore.GREEN, Style.BRIGHT)
            print("1. 🔫 Spara a te stesso")
            print("2. 🎯 Spara al nemico")
            
            # Show items
            available_items = [(k, v) for k, v in self.items.items() if v > 0]
            if available_items:
                print("\nOggetti:")
                for i, (item, count) in enumerate(available_items, 3):
                    icons = {'magnifier': '🔍', 'cigarettes': '🚬', 'handcuffs': '⛓️', 'saw': '🪚', 'beer': '🍺'}
                    names = {'magnifier': 'Lente', 'cigarettes': 'Sigarette', 'handcuffs': 'Manette', 'saw': 'Sega', 'beer': 'Birra'}
                    print(f"{i}. {icons.get(item, '❓')} Usa {names.get(item, item)} ({count})")
            
            print("\n0. Esci dal gioco")
            
            try:
                choice = input("\nScelta: ").strip()
                
                if choice == '0':
                    self.game_running = False
                    return
                
                elif choice == '1':  # Shoot self
                    result, damage = self.shoot_action('self')
                    if result == 'blank':
                        self.type_text("*CLICK* 💨 Sei stato fortunato! Continui...", 0.03, Fore.CYAN)
                        time.sleep(2)
                        # Player continues
                    else:  # live
                        damage_text = f"(-{damage} vite)" if damage > 1 else f"(-{damage} vita)"
                        if self.player_lives <= 0:
                            self.type_text(f"💥 BOOM! {damage_text} Ti sei ucciso!", 0.03, Fore.RED)
                            time.sleep(2)
                            return self.game_over()
                        else:
                            self.type_text(f"💥 BOOM! {damage_text} Sei ferito ma vivo!", 0.03, Fore.YELLOW)
                            time.sleep(2)
                            self.current_player = 'ai'
                
                elif choice == '2':  # Shoot opponent
                    result, damage = self.shoot_action('opponent')
                    if result == 'blank':
                        self.type_text("*CLICK* 💨 Il nemico sorride...", 0.03, Fore.CYAN)
                        time.sleep(2)
                        self.current_player = 'ai'
                    else:  # live
                        damage_text = f"(-{damage} vite)" if damage > 1 else f"(-{damage} vita)"
                        if self.ai_lives <= 0:
                            self.type_text(f"💥 BOOM! {damage_text} Hai ucciso il nemico!", 0.03, Fore.GREEN)
                            self.score += 100 * self.current_round
                            time.sleep(2)
                            return self.next_round()
                        else:
                            self.type_text(f"💥 BOOM! {damage_text} Il nemico è ferito!", 0.03, Fore.YELLOW)
                            time.sleep(2)
                            # Player continues
                
                elif choice.isdigit() and int(choice) >= 3:
                    # Use item
                    item_index = int(choice) - 3
                    if item_index < len(available_items):
                        item_type = available_items[item_index][0]
                        message = self.use_item(item_type)
                        self.type_text(message, 0.03, Fore.MAGENTA)
                        time.sleep(2)
                
                else:
                    self.type_text("Scelta non valida!", 0.03, Fore.RED)
                    time.sleep(1)
                    
            except KeyboardInterrupt:
                self.game_running = False
                return
            except:
                self.type_text("Input non valido!", 0.03, Fore.RED)
                time.sleep(1)
    
    def run(self):
        """Main game loop"""
        try:
            self.show_menu()
            
            # Initialize first round
            total, live, blank = self.generate_round_data(1)
            
            clear_screen()
            self.print_center(self.get_ascii_table())
            self.type_text(f"\nROUND 1 - PREPARAZIONE IN CORSO...", 0.05, Fore.YELLOW)
            time.sleep(2)
            self.type_text(f"Fucile caricato con {total} colpi: {live} letali 🔴, {blank} salve ⚪", 0.03, Fore.CYAN)
            time.sleep(2)
            
            # Main game loop
            while self.game_running:
                if self.current_player == 'player':
                    self.player_turn()
                else:
                    self.ai_turn()
            
            self.print_center("Grazie per aver giocato a BUCKSHOT ROULETTE!", Fore.GREEN)
            
        except KeyboardInterrupt:
            self.print_colored("\nGioco interrotto dall'utente.", Fore.YELLOW)
        except Exception as e:
            self.print_colored(f"Errore inaspettato: {e}", Fore.RED)

def main():
    """Entry point"""
    print("Inizializzazione BUCKSHOT ROULETTE...")
    
    if not COLORS_AVAILABLE:
        print("AVVISO: Colorama non trovato. Installa con: pip install colorama")
        print("Il gioco funzionerà senza colori.")
    
    time.sleep(1)
    
    game = BuckshotRouletteGame()
    game.run()

if __name__ == "__main__":
    main()