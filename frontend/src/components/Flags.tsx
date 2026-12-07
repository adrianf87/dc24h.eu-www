import { useId } from 'react'
import type { Language } from '../i18n/types'

interface FlagProps {
  language: Language
  className?: string
}

export function CountryFlag({ language, className = 'flag-icon' }: FlagProps) {
  const clipId = useId()

  if (language === 'pl-PL') {
    return (
      <svg
        className={className}
        viewBox="0 0 24 16"
        width="22"
        height="15"
        aria-hidden="true"
        role="img"
      >
        <clipPath id={clipId}>
          <rect width="24" height="16" rx="2" />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect width="24" height="8" y="0" fill="#FFFFFF" />
          <rect width="24" height="8" y="8" fill="#DC143C" />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="23.3"
          height="15.3"
          rx="1.8"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.7"
        />
      </svg>
    )
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 16"
      width="22"
      height="15"
      aria-hidden="true"
      role="img"
    >
      <clipPath id={clipId}>
        <rect width="24" height="16" rx="2" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect width="24" height="16" fill="#FFFFFF" />
        <rect y="0" width="24" height="1.23" fill="#B22234" />
        <rect y="2.46" width="24" height="1.23" fill="#B22234" />
        <rect y="4.92" width="24" height="1.23" fill="#B22234" />
        <rect y="7.38" width="24" height="1.23" fill="#B22234" />
        <rect y="9.85" width="24" height="1.23" fill="#B22234" />
        <rect y="12.31" width="24" height="1.23" fill="#B22234" />
        <rect y="14.77" width="24" height="1.23" fill="#B22234" />
        <rect width="10.4" height="8.62" fill="#3C3B6E" />
        <g fill="#FFFFFF">
          <circle cx="1.8" cy="1.5" r="0.48" />
          <circle cx="3.9" cy="1.5" r="0.48" />
          <circle cx="6.0" cy="1.5" r="0.48" />
          <circle cx="8.1" cy="1.5" r="0.48" />
          <circle cx="2.85" cy="3.1" r="0.48" />
          <circle cx="4.95" cy="3.1" r="0.48" />
          <circle cx="7.05" cy="3.1" r="0.48" />
          <circle cx="1.8" cy="4.7" r="0.48" />
          <circle cx="3.9" cy="4.7" r="0.48" />
          <circle cx="6.0" cy="4.7" r="0.48" />
          <circle cx="8.1" cy="4.7" r="0.48" />
          <circle cx="2.85" cy="6.3" r="0.48" />
          <circle cx="4.95" cy="6.3" r="0.48" />
          <circle cx="7.05" cy="6.3" r="0.48" />
          <circle cx="1.8" cy="7.7" r="0.48" />
          <circle cx="3.9" cy="7.7" r="0.48" />
          <circle cx="6.0" cy="7.7" r="0.48" />
          <circle cx="8.1" cy="7.7" r="0.48" />
        </g>
      </g>
      <rect
        x="0.35"
        y="0.35"
        width="23.3"
        height="15.3"
        rx="1.8"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.7"
      />
    </svg>
  )
}
