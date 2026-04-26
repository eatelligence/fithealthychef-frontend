import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { IonGrid, IonRow, IonCol, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { ellipse, star, starHalf, starOutline } from 'ionicons/icons';

interface HomeTestimonial {
  id: number;
  rating: number;
  text: string;
  name: string;
  location: string;
  image: string;
}

@Component({
  selector: 'app-home-testimonials',
  standalone: true,
  imports: [CommonModule, IonGrid, IonRow, IonCol, IonIcon],
  templateUrl: './home-testimonials.component.html',
  styleUrl: './home-testimonials.component.scss'
})
export class HomeTestimonialsComponent implements OnInit {
  testimonials: HomeTestimonial[] = [
    {
      id: 1,
      rating: 4.5,
      text: 'The meals are consistent, convenient and genuinely good. It fits my week perfectly.',
      name: 'Allen Bryant',
      location: 'CA',
      image: '/assets/images/home/avatar-placeholder.svg'
    },
    {
      id: 2,
      rating: 4,
      text: 'Very practical for busy days. The nutritional breakdown makes it easy to stay on track.',
      name: 'David Weller',
      location: 'FL',
      image: '/assets/images/home/avatar-placeholder.svg'
    },
    {
      id: 3,
      rating: 4.5,
      text: 'Fast delivery, clean packaging and solid quality overall. Very easy to recommend.',
      name: 'Maria Perkins',
      location: 'TX',
      image: '/assets/images/home/avatar-placeholder.svg'
    },
    {
      id: 4,
      rating: 5,
      text: 'The food tastes fresh and the portions make sense. It saves me a lot of time every week.',
      name: 'Jessica Miller',
      location: 'NY',
      image: '/assets/images/home/avatar-placeholder.svg'
    },
    {
      id: 5,
      rating: 4,
      text: 'Simple ordering, clear macros, and very easy to fit into a structured meal plan.',
      name: 'Ryan Cooper',
      location: 'WA',
      image: '/assets/images/home/avatar-placeholder.svg'
    },
    {
      id: 6,
      rating: 5,
      text: 'A practical solution for busy weeks. The convenience is real and the product quality is solid.',
      name: 'Sophie Turner',
      location: 'QLD',
      image: '/assets/images/home/avatar-placeholder.svg'
    }
  ];

  currentIndex = 0;
  cardsPerView = 3;

  private touchStartX = 0;
  private touchEndX = 0;

  private mouseStartX = 0;
  private mouseEndX = 0;
  private isDragging = false;

  constructor() {
    addIcons({
      star,
      'star-half': starHalf,
      'star-outline': starOutline,
      ellipse
    });
  }

  ngOnInit(): void {
    this.updateCardsPerView();
  }

  @HostListener('window:resize')
  onResize(): void {
    const oldCardsPerView = this.cardsPerView;
    this.updateCardsPerView();

    if (oldCardsPerView !== this.cardsPerView) {
      this.currentIndex = Math.min(this.currentIndex, this.maxIndex);
    }
  }

  get maxIndex(): number {
    return Math.max(this.testimonials.length - this.cardsPerView, 0);
  }

  get trackTransform(): string {
    const translate = (100 / this.cardsPerView) * this.currentIndex;
    return `translateX(-${translate}%)`;
  }

  get visibleDots(): number[] {
    const count = this.maxIndex + 1;
    return Array.from({ length: count }, (_, i) => i);
  }

  goTo(index: number): void {
    this.currentIndex = Math.max(0, Math.min(index, this.maxIndex));
  }

  next(): void {
    if (this.currentIndex < this.maxIndex) {
      this.currentIndex++;
    }
  }

  prev(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].clientX;
    this.touchEndX = this.touchStartX;
  }

  onTouchMove(event: TouchEvent): void {
    this.touchEndX = event.changedTouches[0].clientX;
  }

  onTouchEnd(): void {
    const deltaX = this.touchStartX - this.touchEndX;
    this.handleSwipe(deltaX);

    this.touchStartX = 0;
    this.touchEndX = 0;
  }

  onMouseDown(event: MouseEvent): void {
    this.isDragging = true;
    this.mouseStartX = event.clientX;
    this.mouseEndX = this.mouseStartX;
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.isDragging) return;
    this.mouseEndX = event.clientX;
  }

  onMouseUp(): void {
    if (!this.isDragging) return;

    const deltaX = this.mouseStartX - this.mouseEndX;
    this.handleSwipe(deltaX);

    this.isDragging = false;
    this.mouseStartX = 0;
    this.mouseEndX = 0;
  }

  onMouseLeave(): void {
    if (!this.isDragging) return;
    this.onMouseUp();
  }

  getStars(rating: number): ('star' | 'star-half' | 'star-outline')[] {
    const stars: ('star' | 'star-half' | 'star-outline')[] = [];
    const rounded = Math.round(rating * 2) / 2;

    for (let i = 1; i <= 5; i++) {
      if (rounded >= i) {
        stars.push('star');
      } else if (rounded === i - 0.5) {
        stars.push('star-half');
      } else {
        stars.push('star-outline');
      }
    }

    return stars;
  }

  get averageRating(): number {
    if (!this.testimonials.length) return 0;

    const total = this.testimonials.reduce((sum, item) => sum + item.rating, 0);
    return Math.round((total / this.testimonials.length) * 10) / 10;
  }

  private handleSwipe(deltaX: number): void {
    const threshold = 50;

    if (deltaX > threshold) {
      this.next();
    } else if (deltaX < -threshold) {
      this.prev();
    }
  }

  private updateCardsPerView(): void {
    const width = window.innerWidth;

    if (width < 768) {
      this.cardsPerView = 1;
    } else if (width < 992) {
      this.cardsPerView = 2;
    } else {
      this.cardsPerView = 3;
    }
  }
}
