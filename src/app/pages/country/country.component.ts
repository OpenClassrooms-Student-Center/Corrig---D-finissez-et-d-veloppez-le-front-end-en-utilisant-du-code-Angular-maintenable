import { Component, DestroyRef, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import Chart from 'chart.js/auto';
import { Olympic } from 'src/app/core/models/Olympic';
import { Participation } from 'src/app/core/models/Participation';
import { OlympicService } from 'src/app/core/services/olympic.service';
import { HeaderPage } from '../../core/models/HeaderPage';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrls: ['./country.component.scss']
})
export class CountryComponent implements OnInit {

  public lineChart!: Chart<"line", string[], number>;
  public countryName!: string;
  public totalEntries: number = 0;
  public totalMedals: number = 0;
  public totalAthletes: number = 0;
  public error!: string;
  public headerPage: HeaderPage = {
    title: this.countryName,
    indicators: [
      {
        name: "Number of entries",
        value: this.totalEntries
      },
      {
        name: "Total Number of medals",
        value: this.totalMedals
      },
      {
        name: "Total Number of athletes",
        value: this.totalAthletes
      },
    ]
  }

  constructor(private olympicService: OlympicService,
              private router: Router,
              private route: ActivatedRoute,
              private destroyRef: DestroyRef) {
  }

  ngOnInit(): void {
    let country: string | null = null;
    this.route.paramMap.subscribe((param: ParamMap) => country = param.get('countryName'));
    this.olympicService.getOlympics().pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((olympics: Olympic[]) => {
          const selectedCountry = olympics.find((olympic: Olympic) => olympic.country === country);
          if (!selectedCountry) {
            this.router.navigate(['/not-found']);
          } else {
            this.countryName = selectedCountry.country;
            this.headerPage.title = this.countryName;
            const participations = selectedCountry?.participations.map((participation: Participation) => participation);
            this.totalEntries = participations?.length ?? 0;
            this.headerPage.indicators[0].value = this.totalEntries;
            const years = selectedCountry?.participations.map((participation: Participation) => participation.year) ?? [];
            const medals = selectedCountry?.participations.map((participation: Participation) => participation.medalsCount.toString()) ?? [];
            this.totalMedals = medals.reduce((accumulator, item) => accumulator + parseInt(item), 0);
            this.headerPage.indicators[1].value = this.totalMedals;
            const athletes = selectedCountry?.participations.map((participation: Participation) => participation.athleteCount.toString()) ?? [];
            this.totalAthletes = athletes.reduce((accumulator, item) => accumulator + parseInt(item), 0);
            this.headerPage.indicators[2].value = this.totalAthletes;
            this.buildChart(years, medals);
          }
        }
      )
  }

  buildChart(years: number[], medals: string[]): void {
    const lineChart = new Chart("countryChart", {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: "medals",
            data: medals,
            backgroundColor: '#0b868f'
          },
        ]
      },
      options: {
        aspectRatio: 2.5
      }
    });
    this.lineChart = lineChart
  }
}
