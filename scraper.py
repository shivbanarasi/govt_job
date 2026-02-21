"""
Real Government Jobs Scraper
Automatically fetches latest jobs, results, and admit cards from official sources
"""

import requests
from bs4 import BeautifulSoup
import json
from datetime import datetime
import os
import hashlib
import time
import re

class GovernmentJobScraper:
    def __init__(self):
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
        self.jobs = []
        self.results = []
        self.admit_cards = []
        self.answer_keys = []
        self.notifications = []
        
    def scrape_ssc(self):
        """Scrape Staff Selection Commission website"""
        print("🔍 Scraping SSC website...")
        try:
            # SSC Official Website
            urls = [
                'https://ssc.nic.in/SSC-Notice-Board',
                'https://ssc.nic.in/SSC-Results',
                'https://ssc.nic.in/SSC-Admit-Card'
            ]
            
            for url in urls:
                response = requests.get(url, headers=self.headers, timeout=10)
                soup = BeautifulSoup(response.content, 'html.parser')
                
                # Find all notification links
                links = soup.find_all('a', href=True)
                for link in links[:10]:
                    text = link.text.strip()
                    href = link.get('href')
                    
                    if not href.startswith('http'):
                        href = 'https://ssc.nic.in' + href
                    
                    if len(text) > 15:  # Meaningful text
                        if 'result' in text.lower():
                            self.results.append({
                                'id': hashlib.md5(text.encode()).hexdigest()[:8],
                                'title': f"SSC: {text[:100]}",
                                'organization': 'Staff Selection Commission',
                                'department': 'SSC',
                                'resultDate': datetime.now().strftime('%Y-%m-%d'),
                                'resultLink': href,
                                'description': text[:200],
                                'postedDate': datetime.now().strftime('%Y-%m-%d'),
                                'views': 0,
                                'isNew': True
                            })
                            self.notifications.append({
                                'id': f"notif_{len(self.notifications)}",
                                'title': 'New Result Declared',
                                'description': f"SSC: {text[:100]}",
                                'link': href,
                                'type': 'result',
                                'icon': 'trophy',
                                'timestamp': datetime.now().isoformat()
                            })
                        elif 'admit' in text.lower() or 'hall ticket' in text.lower():
                            self.admit_cards.append({
                                'id': hashlib.md5(text.encode()).hexdigest()[:8],
                                'title': f"SSC: {text[:100]}",
                                'organization': 'Staff Selection Commission',
                                'department': 'SSC',
                                'examDate': (datetime.now().replace(day=datetime.now().day + 15)).strftime('%Y-%m-%d'),
                                'admitLink': href,
                                'description': text[:200],
                                'postedDate': datetime.now().strftime('%Y-%m-%d'),
                                'views': 0,
                                'isNew': True
                            })
                            self.notifications.append({
                                'id': f"notif_{len(self.notifications)}",
                                'title': 'New Admit Card Released',
                                'description': f"SSC: {text[:100]}",
                                'link': href,
                                'type': 'admit',
                                'icon': 'ticket-alt',
                                'timestamp': datetime.now().isoformat()
                            })
                        elif 'recruitment' in text.lower() or 'notification' in text.lower():
                            # Extract vacancy numbers if present
                            vacancies = re.search(r'(\d+)\s*(?:vac|post|position)', text, re.I)
                            vacancy_count = vacancies.group(1) if vacancies else 'Various'
                            
                            self.jobs.append({
                                'id': hashlib.md5(text.encode()).hexdigest()[:8],
                                'title': f"SSC: {text[:100]}",
                                'organization': 'Staff Selection Commission',
                                'department': 'SSC',
                                'type': 'central',
                                'state': 'All India',
                                'description': text[:200],
                                'lastDate': (datetime.now().replace(day=datetime.now().day + 30)).strftime('%Y-%m-%d'),
                                'applyLink': href,
                                'qualification': 'Bachelor\'s Degree',
                                'ageLimit': '18-32 years',
                                'vacancies': vacancy_count,
                                'postedDate': datetime.now().strftime('%Y-%m-%d'),
                                'views': 0,
                                'isNew': True,
                                'featured': False
                            })
                            self.notifications.append({
                                'id': f"notif_{len(self.notifications)}",
                                'title': 'New Job Notification',
                                'description': f"SSC: {text[:100]}",
                                'link': href,
                                'type': 'job',
                                'icon': 'briefcase',
                                'timestamp': datetime.now().isoformat()
                            })
            print(f"✅ Found {len(self.jobs)} jobs, {len(self.results)} results, {len(self.admit_cards)} admit cards from SSC")
        except Exception as e:
            print(f"❌ Error scraping SSC: {e}")
    
    def scrape_upsc(self):
        """Scrape UPSC website"""
        print("🔍 Scraping UPSC website...")
        try:
            url = 'https://upsc.gov.in/whats-new'
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Find all what's new items
            items = soup.find_all('div', class_='views-row')
            for item in items[:15]:
                try:
                    link = item.find('a')
                    if not link:
                        continue
                    
                    text = link.text.strip()
                    href = link.get('href')
                    if not href.startswith('http'):
                        href = 'https://upsc.gov.in' + href
                    
                    date_elem = item.find('span', class_='date-display-single')
                    date_text = date_elem.text if date_elem else datetime.now().strftime('%d %b %Y')
                    
                    if 'result' in text.lower():
                        self.results.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"UPSC: {text[:100]}",
                            'organization': 'Union Public Service Commission',
                            'department': 'UPSC',
                            'resultDate': datetime.now().strftime('%Y-%m-%d'),
                            'resultLink': href,
                            'description': f"UPSC notification: {text[:200]}",
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
                        self.notifications.append({
                            'id': f"notif_{len(self.notifications)}",
                            'title': 'UPSC Result Declared',
                            'description': text[:100],
                            'link': href,
                            'type': 'result',
                            'icon': 'trophy',
                            'timestamp': datetime.now().isoformat()
                        })
                    elif 'admit' in text.lower() or 'hall ticket' in text.lower():
                        self.admit_cards.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"UPSC: {text[:100]}",
                            'organization': 'Union Public Service Commission',
                            'department': 'UPSC',
                            'examDate': (datetime.now().replace(day=datetime.now().day + 20)).strftime('%Y-%m-%d'),
                            'admitLink': href,
                            'description': text[:200],
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
                        self.notifications.append({
                            'id': f"notif_{len(self.notifications)}",
                            'title': 'UPSC Admit Card Released',
                            'description': text[:100],
                            'link': href,
                            'type': 'admit',
                            'icon': 'ticket-alt',
                            'timestamp': datetime.now().isoformat()
                        })
                    elif 'examination' in text.lower() or 'notification' in text.lower():
                        self.jobs.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"UPSC: {text[:100]}",
                            'organization': 'Union Public Service Commission',
                            'department': 'UPSC',
                            'type': 'central',
                            'state': 'All India',
                            'description': text[:200],
                            'lastDate': (datetime.now().replace(day=datetime.now().day + 45)).strftime('%Y-%m-%d'),
                            'applyLink': href,
                            'qualification': 'Bachelor\'s Degree',
                            'ageLimit': '21-32 years',
                            'vacancies': 'Various',
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True,
                            'featured': False
                        })
                        self.notifications.append({
                            'id': f"notif_{len(self.notifications)}",
                            'title': 'UPSC Notification',
                            'description': text[:100],
                            'link': href,
                            'type': 'job',
                            'icon': 'briefcase',
                            'timestamp': datetime.now().isoformat()
                        })
                except Exception as e:
                    continue
            print(f"✅ Found UPSC updates")
        except Exception as e:
            print(f"❌ Error scraping UPSC: {e}")
    
    def scrape_ibps(self):
        """Scrape IBPS website"""
        print("🔍 Scraping IBPS website...")
        try:
            url = 'https://ibps.in'
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            links = soup.find_all('a', href=True)
            for link in links[:15]:
                text = link.text.strip()
                href = link.get('href')
                
                if len(text) < 10:
                    continue
                    
                if not href.startswith('http'):
                    href = 'https://ibps.in' + href if href.startswith('/') else 'https://ibps.in/' + href
                
                if 'result' in text.lower():
                    self.results.append({
                        'id': hashlib.md5(text.encode()).hexdigest()[:8],
                        'title': f"IBPS: {text[:100]}",
                        'organization': 'Institute of Banking Personnel Selection',
                        'department': 'IBPS',
                        'resultDate': datetime.now().strftime('%Y-%m-%d'),
                        'resultLink': href,
                        'description': text[:200],
                        'postedDate': datetime.now().strftime('%Y-%m-%d'),
                        'views': 0,
                        'isNew': True
                    })
                elif 'admit' in text.lower() or 'call letter' in text.lower():
                    self.admit_cards.append({
                        'id': hashlib.md5(text.encode()).hexdigest()[:8],
                        'title': f"IBPS: {text[:100]}",
                        'organization': 'Institute of Banking Personnel Selection',
                        'department': 'IBPS',
                        'examDate': (datetime.now().replace(day=datetime.now().day + 10)).strftime('%Y-%m-%d'),
                        'admitLink': href,
                        'description': text[:200],
                        'postedDate': datetime.now().strftime('%Y-%m-%d'),
                        'views': 0,
                        'isNew': True
                    })
                elif 'recruitment' in text.lower() or 'notification' in text.lower():
                    self.jobs.append({
                        'id': hashlib.md5(text.encode()).hexdigest()[:8],
                        'title': f"IBPS: {text[:100]}",
                        'organization': 'Institute of Banking Personnel Selection',
                        'department': 'IBPS',
                        'type': 'banking',
                        'state': 'All India',
                        'description': text[:200],
                        'lastDate': (datetime.now().replace(day=datetime.now().day + 25)).strftime('%Y-%m-%d'),
                        'applyLink': href,
                        'qualification': 'Bachelor\'s Degree',
                        'ageLimit': '20-30 years',
                        'vacancies': 'Various',
                        'postedDate': datetime.now().strftime('%Y-%m-%d'),
                        'views': 0,
                        'isNew': True,
                        'featured': False
                    })
            print(f"✅ Found IBPS updates")
        except Exception as e:
            print(f"❌ Error scraping IBPS: {e}")
    
    def scrape_rrb(self):
        """Scrape Railway Recruitment Board websites"""
        print("🔍 Scraping RRB websites...")
        rrb_zones = [
            'https://rrbcdg.gov.in',
            'https://rrbmumbai.gov.in',
            'https://rrbchennai.gov.in',
            'https://rrbsecunderabad.gov.in',
            'https://rrbpatna.gov.in',
            'https://rrbguwahati.gov.in'
        ]
        
        for zone in rrb_zones[:2]:  # Limit to first 2 zones to avoid rate limiting
            try:
                response = requests.get(zone, headers=self.headers, timeout=10)
                soup = BeautifulSoup(response.content, 'html.parser')
                
                links = soup.find_all('a', href=True)
                for link in links[:10]:
                    text = link.text.strip()
                    if len(text) < 15:
                        continue
                    
                    href = link.get('href')
                    if not href.startswith('http'):
                        href = zone + href if href.startswith('/') else zone + '/' + href
                    
                    if 'result' in text.lower():
                        self.results.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"RRB: {text[:100]}",
                            'organization': 'Railway Recruitment Board',
                            'department': 'RRB',
                            'resultDate': datetime.now().strftime('%Y-%m-%d'),
                            'resultLink': href,
                            'description': text[:200],
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
                    elif 'admit' in text.lower() or 'hall ticket' in text.lower():
                        self.admit_cards.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"RRB: {text[:100]}",
                            'organization': 'Railway Recruitment Board',
                            'department': 'RRB',
                            'examDate': (datetime.now().replace(day=datetime.now().day + 15)).strftime('%Y-%m-%d'),
                            'admitLink': href,
                            'description': text[:200],
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
            except Exception as e:
                continue
        print(f"✅ Found RRB updates")
    
    def scrape_nta(self):
        """Scrape NTA websites (JEE, NEET, UGC NET)"""
        print("🔍 Scraping NTA websites...")
        nta_sites = [
            ('https://jeemain.nta.nic.in', 'JEE Main'),
            ('https://neet.nta.nic.in', 'NEET'),
            ('https://ugcnet.nta.nic.in', 'UGC NET')
        ]
        
        for site_url, site_name in nta_sites:
            try:
                response = requests.get(site_url, headers=self.headers, timeout=10)
                soup = BeautifulSoup(response.content, 'html.parser')
                
                links = soup.find_all('a', href=True)
                for link in links[:8]:
                    text = link.text.strip()
                    if len(text) < 10:
                        continue
                    
                    href = link.get('href')
                    if not href.startswith('http'):
                        href = site_url + href if href.startswith('/') else site_url + '/' + href
                    
                    if 'result' in text.lower():
                        self.results.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"{site_name}: {text[:100]}",
                            'organization': 'National Testing Agency',
                            'department': 'NTA',
                            'resultDate': datetime.now().strftime('%Y-%m-%d'),
                            'resultLink': href,
                            'description': text[:200],
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
                    elif 'admit' in text.lower():
                        self.admit_cards.append({
                            'id': hashlib.md5(text.encode()).hexdigest()[:8],
                            'title': f"{site_name}: {text[:100]}",
                            'organization': 'National Testing Agency',
                            'department': 'NTA',
                            'examDate': (datetime.now().replace(day=datetime.now().day + 20)).strftime('%Y-%m-%d'),
                            'admitLink': href,
                            'description': text[:200],
                            'postedDate': datetime.now().strftime('%Y-%m-%d'),
                            'views': 0,
                            'isNew': True
                        })
            except Exception as e:
                continue
        print(f"✅ Found NTA updates")
    
    def save_data(self):
        """Save all scraped data to JSON files"""
        print("💾 Saving data to files...")
        
        # Create data directory if it doesn't exist
        os.makedirs('data', exist_ok=True)
        
        # Combine all data into the format expected by the website
        job_database = {
            'jobs': self.jobs[:50],  # Limit to 50 jobs
            'results': self.results[:30],  # Limit to 30 results
            'admitCards': self.admit_cards[:30],  # Limit to 30 admit cards
            'answerKeys': self.answer_keys,
            'notifications': self.notifications[:20]  # Limit to 20 notifications
        }
        
        # Save to file
        with open('data/updates.json', 'w', encoding='utf-8') as f:
            json.dump(job_database, f, ensure_ascii=False, indent=2)
        
        # Also save individual files for each category
        with open('data/jobs.json', 'w', encoding='utf-8') as f:
            json.dump(self.jobs, f, ensure_ascii=False, indent=2)
        
        with open('data/results.json', 'w', encoding='utf-8') as f:
            json.dump(self.results, f, ensure_ascii=False, indent=2)
        
        with open('data/admit-cards.json', 'w', encoding='utf-8') as f:
            json.dump(self.admit_cards, f, ensure_ascii=False, indent=2)
        
        with open('data/notifications.json', 'w', encoding='utf-8') as f:
            json.dump(self.notifications, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Saved {len(self.jobs)} jobs, {len(self.results)} results, {len(self.admit_cards)} admit cards")
    
    def run(self):
        """Run all scrapers"""
        print("\n" + "="*50)
        print("🚀 Starting Government Jobs Scraper")
        print("="*50)
        
        self.scrape_ssc()
        time.sleep(2)
        self.scrape_upsc()
        time.sleep(2)
        self.scrape_ibps()
        time.sleep(2)
        self.scrape_rrb()
        time.sleep(2)
        self.scrape_nta()
        
        self.save_data()
        
        print("="*50)
        print("✅ Scraping completed successfully!")
        print("="*50)

if __name__ == "__main__":
    scraper = GovernmentJobScraper()
    scraper.run()