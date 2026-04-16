import socket

def scan_ports(ip,ports):
    open_ports=[]
    for p in ports:
        try:
            s=socket.socket()
            s.settimeout(0.3)
            s.connect((ip,p))
            open_ports.append(p)
            s.close()
        except:
            pass
    return open_ports
