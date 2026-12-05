import { Heart, MapPin, Star } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import './DestinationCard.css'

export default function DestinationCard({ dest, onView, onToggleFavorite }) {
  const [localLiked, setLocalLiked] = useState(dest.liked || false)
  const liked = onToggleFavorite ? !!dest.liked : localLiked

  const handleLike = (e) => {
    e.stopPropagation()
    if (onToggleFavorite) {
      onToggleFavorite(dest)
      toast(liked ? 'Removed from favorites' : 'Added to favorites!', {
        icon: liked ? '💔' : '❤️'
      })
      return
    }
    setLocalLiked(l => {
      toast(l ? 'Removed from favorites' : 'Added to favorites!', {
        icon: l ? '💔' : '❤️'
      })
      return !l
    })
  }

  return (
    <div className="dest-card" onClick={() => onView?.(dest)}>
      <div className="dest-img-wrap">
        <img
          src={dest.image}
          alt={dest.name}
          className="dest-img"
          loading="lazy"
          onError={e => { e.target.src = `https://source.unsplash.com/400x260/?${dest.name},travel` }}
        />
        <div className="dest-img-overlay" />
        <button className={`dest-like ${liked ? 'active' : ''}`} onClick={handleLike} title={liked ? 'Remove from favorites' : 'Add to favorites'}>
          <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
        </button>
        <span className="dest-category badge badge-cyan">{dest.category}</span>
      </div>
      <div className="dest-body">
        <div className="dest-info">
          <h3 className="dest-name">{dest.name}</h3>
          <div className="dest-location">
            <MapPin size={12} />
            <span>{dest.country}</span>
          </div>
        </div>
        <div className="dest-meta">
          <div className="dest-rating">
            <Star size={12} fill="currentColor" />
            <span>{dest.rating}</span>
          </div>
          <div className="dest-budget">
            <span>{dest.budget}</span>
          </div>
        </div>
        <button
          className="dest-view-btn btn btn-ghost"
          onClick={(e) => { e.stopPropagation(); onView?.(dest) }}
        >
          Plan This Trip
        </button>
      </div>
    </div>
  )
}
