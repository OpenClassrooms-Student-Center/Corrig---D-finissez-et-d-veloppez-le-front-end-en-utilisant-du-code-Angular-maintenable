import { Component, DestroyRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { Olympic } from 'src/app/core/models/Olympic';
import { Participation } from 'src/app/core/models/Participation';
import { OlympicService } from 'src/app/core/services/olympic.service';
import { HeaderPage } from '../../core/models/HeaderPage';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  public pieChart!: Chart<"pie", number[], string>;
  public totalCountries: number = 0
  public nbJOs: number = 0
  public error!: string
  public headerPage: HeaderPage = {
    title: "Medals per Country",
    indicators: [
      {
        name: "Number of countries",
        value: this.totalCountries
      },
      {
        name: "Number of JOs",
        value: this.nbJOs
      },
    ]
  }

  constructor(private olympicService: OlympicService,
              private router: Router,
              private destroyRef: DestroyRef) { }

  ngOnInit(): void {
    this.olympicService.getOlympics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(
        (olympics: Olympic []) => {
          if (olympics && olympics.length > 0) {
            const countries: string[] = olympics.map((olympic: Olympic) => olympic.country);
            this.totalCountries = countries.length;
            this.headerPage.indicators[0].value = this.totalCountries;
            this.nbJOs = Array.from(new Set(olympics.map(olympic => olympic.participations.map(f => f.year)).flat())).length;
            this.headerPage.indicators[1].value = this.nbJOs;
            const medals = olympics.map((olympic: Olympic) => olympic.participations.map((participation: Participation) => (participation.medalsCount)));
            const sumOfAllMedalsYears = medals.map(medal => medal.reduce((acc, medal) => acc + medal, 0));
            this.buildPieChart(countries, sumOfAllMedalsYears);
          }
        }
      )
  }

  buildPieChart(countries: string[], sumOfAllMedalsYears: number[]): void {
    const pieChart = new Chart("DashboardPieChart", {
      type: 'pie',
      data: {
        labels: countries,
        datasets: [{
          label: 'Medals',
          data: sumOfAllMedalsYears,
          backgroundColor: ['#0b868f', '#adc3de', '#7a3c53', '#8f6263', 'orange', '#94819d'],
          hoverOffset: 4
        }],
      },
      options: {
        aspectRatio: 2.5,
        onClick: (e) => {
          if (e.native) {
            const points = pieChart.getElementsAtEventForMode(e.native, 'point', {intersect: true}, true)
            if (points.length) {
              const firstPoint = points[0];
              const countryName = pieChart.data.labels ? pieChart.data.labels[firstPoint.index] : ''
              this.router.navigate(['country', countryName]);
            }
          }
        }
      }
    });
    this.pieChart = pieChart
  }
}

