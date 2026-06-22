!macro closeDesktopLapplandProcess PROCESS_NAME LABEL_ID
  retry_${LABEL_ID}:
  ${nsProcess::FindProcess} "${PROCESS_NAME}" $0
  ${if} $0 != 0
    Goto done_${LABEL_ID}
  ${endif}

  DetailPrint `Closing running "${PROCESS_NAME}"...`
  nsExec::ExecToLog `$SYSDIR\taskkill.exe /IM "${PROCESS_NAME}" /T`
  Sleep 1000

  ${nsProcess::FindProcess} "${PROCESS_NAME}" $0
  ${if} $0 == 0
    nsExec::ExecToLog `$SYSDIR\taskkill.exe /F /IM "${PROCESS_NAME}" /T`
    Sleep 1000
  ${endif}

  ${nsProcess::FindProcess} "${PROCESS_NAME}" $0
  ${if} $0 == 0
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" IDRETRY retry_${LABEL_ID} IDCANCEL 0
    Quit
  ${endif}

  done_${LABEL_ID}:
!macroend

!macro customCheckAppRunning
  !insertmacro closeDesktopLapplandProcess "Desktop Lappland.exe" current
  !insertmacro closeDesktopLapplandProcess "desktop-lappland.exe" legacy
!macroend
