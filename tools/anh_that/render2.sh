cd /home/claude/b5
for k in "$@"; do n=$(python3 -c "import json;print(int(json.load(open('$k/tl.json'))['total']*30))"); h=$((n/2)); rm -f $k/pic.mp4
python3 film2.py $k v 0 $h $k/a.mp4 & python3 film2.py $k v $h $n $k/b.mp4 & wait
printf "file a.mp4\nfile b.mp4\n" > $k/l.txt; ffmpeg -y -v error -f concat -safe 0 -i $k/l.txt -c copy $k/pic.mp4; echo done $k $(date +%T); done
