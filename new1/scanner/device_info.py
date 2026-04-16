import socket,subprocess,re

def get_hostname(ip):
    try: return socket.gethostbyaddr(ip)[0]
    except: return "Unknown"

def get_mac(ip):
    try:
        out=subprocess.check_output(f"arp -a {ip}",shell=True).decode()
        mac=re.search(r"([0-9a-f]{2}[:-]){5}[0-9a-f]{2}",out.lower())
        return mac.group(0) if mac else "Unknown"
    except:
        return "Unknown"
