-- Only for tests: presses "Allow" when the Mac asks whether Hindi Easy may show notifications.
set report to ""
tell application "System Events"
	repeat with pn in {"NotificationCenter", "UserNotificationCenter"}
		if exists process pn then
			tell process pn
				repeat with w in windows
					repeat with e in (entire contents of w)
						try
							set report to report & (role of e as text) & " " & (name of e as text) & " " & (description of e as text)
						end try
						try
							if (role of e is "AXButton" or role of e is "AXMenuItem") and name of e is "Allow" then
								click e
								return "clicked Allow"
							end if
						end try
						try
							repeat with a in (actions of e)
								set report to report & " [" & (description of a as text) & "]"
								if (description of a as text) is "Allow" then
									perform a
									return "pressed Allow"
								end if
							end repeat
						end try
						set report to report & linefeed
					end repeat
				end repeat
			end tell
		end if
	end repeat
end tell
return "not found: " & report
