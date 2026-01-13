import { reviews } from '@/services/mockData';
import { Star } from 'lucide-react';

export default function ReviewsPage() {
  return (
    <div className="px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1600px] mx-auto w-full pt-40 pb-20">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-text-main tracking-tight mb-4">Guest Reviews</h1>
          <div className="flex items-center gap-2">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-current" />
              ))}
            </div>
            <span className="font-bold text-lg">4.9</span>
            <span className="text-gray-500">· {reviews.length} reviews</span>
          </div>
        </div>

        <div className="space-y-12">
          {reviews.map((review) => (
            <div key={review.id} className="border-b pb-8 last:border-0">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500">
                  {review.user_name?.charAt(0) || '?'}
                </div>
                <div>
                  <h3 className="font-bold">{review.user_name || 'Anonymous'}</h3>
                  <p className="text-sm text-gray-500">
                    {review.created_at ? new Date(review.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric'
                    }) : 'Unknown date'}
                  </p>
                </div>
              </div>
              <div className="flex text-yellow-400 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`} 
                  />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed">
                {review.comment}
              </p>
            </div>
          ))}
        </div>

        {/* Mock form for adding a review */}
        <div className="mt-16 bg-gray-50 p-8 rounded-2xl">
          <h2 className="text-xl font-bold mb-4">Leave a Review</h2>
          <p className="text-gray-600 mb-6 text-sm">Shared your experience with future guests.</p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Rating</label>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-gray-300 cursor-pointer hover:text-yellow-400" />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Comment</label>
              <textarea 
                className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-primary outline-none" 
                rows={4}
                placeholder="How was your stay?"
              ></textarea>
            </div>
            <button className="bg-black text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-800 transition">
              Submit Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
