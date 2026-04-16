import os, threading
from queue import Queue

active_devices=[]
lock=threading.Lock()

def ping(ip):
    param = "-n" if os.name=="nt" else "-c"
    cmd = f"ping {param} 1 {ip}"
    return os.system(cmd)==0

def worker(q):
    while not q.empty():
        ip=q.get()
        if ping(ip):
            with lock:
                active_devices.append(ip)
        q.task_done()

def scan_network(base_ip):
    global active_devices
    active_devices=[]
    q=Queue()
    for i in range(1,255):
        q.put(f"{base_ip}.{i}")
    for _ in range(50):
        threading.Thread(target=worker,args=(q,)).start()
    q.join()
    return active_devices
