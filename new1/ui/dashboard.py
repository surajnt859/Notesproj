import tkinter as tk
from tkinter import ttk
import threading
from scanner.network_scanner import scan_network
from scanner.port_scanner import scan_ports
from scanner.device_info import get_hostname

class Dashboard:
    def __init__(self,root):
        self.root=root
        self.root.title("Ultra Scanner")
        self.data=[]

        self.ip=tk.Entry(root)
        self.ip.insert(0,"192.168.1")
        self.ip.pack()

        self.btn=tk.Button(root,text="Scan",command=self.start)
        self.btn.pack()

        self.tree=ttk.Treeview(root,columns=("IP","Host","Ports"),show="headings")
        for c in ("IP","Host","Ports"):
            self.tree.heading(c,text=c)
        self.tree.pack(fill=tk.BOTH,expand=True)

    def start(self):
        threading.Thread(target=self.scan).start()

    def scan(self):
        devices=scan_network(self.ip.get())
        for ip in devices:
            host=get_hostname(ip)
            ports=scan_ports(ip,[22,80,443])
            self.tree.insert("",tk.END,values=(ip,host,ports))
