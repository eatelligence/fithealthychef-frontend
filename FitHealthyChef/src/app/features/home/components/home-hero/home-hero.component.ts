import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-hero.component.html',
  styleUrl: './home-hero.component.scss'
})
export class HomeHeroComponent implements OnInit, OnDestroy {
  slides = [
    '/assets/images/home/slideshow/hero-1.webp',
    '/assets/images/home/slideshow/hero-2.webp',
    '/assets/images/home/slideshow/hero-3.webp',
    '/assets/images/home/slideshow/hero-4.webp',
    '/assets/images/home/slideshow/hero-5.webp',
    '/assets/images/home/slideshow/hero-6.webp',
    '/assets/images/home/slideshow/hero-7.webp',
    '/assets/images/home/slideshow/hero-8.webp',
  ];

  currentSlide = 0;
  private intervalId?: number;

  ngOnInit(): void {
    this.intervalId = window.setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      window.clearInterval(this.intervalId);
    }
  }
}
