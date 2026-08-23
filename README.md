# pomodoro-cli

Pomodoro focus timer for your terminal — live progress bar, bell on phase
change, session summary.

## Usage

```bash
node pomodoro.mjs                  # 4 × (25 min work / 5 min break)
node pomodoro.mjs -w 50 -b 10      # custom lengths
node pomodoro.mjs -c 8             # more cycles
node pomodoro.mjs --no-bell        # silence terminal bell
```

## Output

```
pomodoro 1/4 — focus!
[########################----] 00:01
done! time for a break.
break — step away from the screen
[############################] 00:00
break over.
```

Ctrl+C exits early with a summary of completed pomodoros and total focused
minutes.

## Requirements

Node.js 18+ (standard library only).

## License

MIT
