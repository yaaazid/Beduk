cd /home/user/beduk/alat/seni
for q in isya_lt magrib_lt siang_lt subuh_lt sore_lt pagi_lt; do TH=4 SPP=80 nice -n 5 /opt/blv/bin/python surau.py jadi $q > log_$q.txt 2>&1; done; echo selesai > selesai.txt
