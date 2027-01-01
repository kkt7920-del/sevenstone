# 공유 주소(main 가지)에 /home/claude/site 폴더를 올린다
cd /home/claude/evenstone; export GIT_INDEX_FILE=/tmp/site.idx; rm -f $GIT_INDEX_FILE
git fetch -q github main; P=$(git rev-parse FETCH_HEAD); git --work-tree=/home/claude/site add -A -f .; T=$(git write-tree); C=$(git commit-tree $T -p $P -m "$1

Co-Authored-By: Claude <noreply@anthropic.com>"); echo $C; git push github $C:refs/heads/main 2>&1 </dev/null | tail -3
