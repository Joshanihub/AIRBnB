'use client';

import React, { useState } from 'react';
import { Share2, Copy, MessageCircle, Mail, Link2, X, Check, Send } from 'lucide-react';
import { Button } from './ui/Button';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  roomId: number;
  roomImage?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  roomName,
  roomId,
  roomImage
}) => {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      const url = `${window.location.origin}/rooms/${roomId}?ref=share`;
      setShareUrl(url);
      
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, roomId, onClose]);

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: roomName,
        text: `Check out this amazing place: ${roomName}`,
        url: shareUrl
      });
      onClose();
    } catch (error) {
      console.log('Share cancelled or failed');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link');
    }
  };

  const handleWhatsAppShare = () => {
    const text = `Check out this amazing place: ${roomName} ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleEmailShare = () => {
    const subject = `Check out ${roomName}`;
    const body = `I found this amazing place and thought you might like it:\n\n${roomName}\n${shareUrl}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
  };

  const handleTelegramShare = () => {
    const text = `Check out this amazing place: ${roomName} ${shareUrl}`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(roomName)}`, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div className="glass-panel rounded-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-bnb-cream">Share this place</h3>
          <button
            onClick={onClose}
            className="p-2 text-bnb-silver hover:text-bnb-cream transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview */}
        <div className="flex gap-4 mb-6 p-4 bg-white/5 rounded-xl">
          {roomImage && (
            <img
              src={roomImage}
              alt={roomName}
              className="w-16 h-16 rounded-lg object-cover"
            />
          )}
          <div className="flex-1">
            <h4 className="font-bold text-bnb-cream mb-1">{roomName}</h4>
            <p className="text-sm text-bnb-silver/60">Share with friends and family</p>
          </div>
        </div>

        {/* Share Options */}
        <div className="space-y-3">
          {typeof navigator.share === 'function' && (
            <Button
              className="w-full btn-primary justify-start gap-3"
              onClick={handleNativeShare}
            >
              <Share2 className="w-4 h-4" />
              Share via device
            </Button>
          )}

          <Button
            variant="ghost"
            className="w-full btn-glass justify-start gap-3"
            onClick={handleCopyLink}
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link copied!' : 'Copy link'}
          </Button>

          <Button
            variant="ghost"
            className="w-full btn-glass justify-start gap-3"
            onClick={handleWhatsAppShare}
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </Button>

          <Button
            variant="ghost"
            className="w-full btn-glass justify-start gap-3"
            onClick={handleTelegramShare}
          >
            <Send className="w-4 h-4" />
            Telegram
          </Button>

          <Button
            variant="ghost"
            className="w-full btn-glass justify-start gap-3"
            onClick={handleEmailShare}
          >
            <Mail className="w-4 h-4" />
            Email
          </Button>
        </div>

        {/* Referral Info */}
        <div className="mt-6 p-4 bg-bnb-accent/10 rounded-xl border border-bnb-accent/20">
          <div className="flex items-center gap-2 mb-2">
            <Link2 className="w-4 h-4 text-bnb-accent" />
            <span className="text-sm font-bold text-bnb-accent">Earn rewards</span>
          </div>
          <p className="text-xs text-bnb-silver/60">
            Share your referral link and earn credits when friends book their first stay.
          </p>
        </div>
      </div>
    </div>
  );
};
