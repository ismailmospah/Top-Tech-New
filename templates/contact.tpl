<section class="ct">
  <h1 class="big" id="big" aria-label="{{ct_h}}">{{ct_h_line}}</h1>
  <p class="ct-sub">{{ct_sub}}</p>
  <div class="ct-grid">
    <form class="ct-form" id="form" novalidate>
      <fieldset><legend>{{ct_type}}</legend><div class="picks">{{picks_html}}</div></fieldset>
      <fieldset><legend>{{ct_len}}</legend><div class="chips">{{lens_html}}</div></fieldset>
      <fieldset><legend>{{ct_market}}</legend><div class="chips">{{markets_html}}</div></fieldset>
      <div class="fields">
        <div class="field"><label for="f-name">{{ct_name}}</label><input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name"><p class="err" id="e-name" hidden>{{err_name}}</p></div>
        <div class="field"><label for="f-brand">{{ct_brand}} <small>{{optional}}</small></label><input id="f-brand" name="brand" autocomplete="organization"></div>
        <div class="field wide"><label for="f-phone">{{ct_phone}}</label><input id="f-phone" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" required aria-describedby="e-phone"><p class="err" id="e-phone" hidden>{{err_phone}}</p></div>
        <div class="field wide"><label for="f-budget">{{ct_budget}} <small>{{optional}}</small></label><input id="f-budget" name="budget" autocomplete="off"></div>
        <div class="field wide"><label for="f-msg">{{ct_msg}}</label><textarea id="f-msg" name="message" rows="5" placeholder="{{ct_msg_ph}}" required aria-describedby="e-msg"></textarea><p class="err" id="e-msg" hidden>{{err_msg}}</p></div>
      </div>
      <div class="ct-send"><button class="btn btn-lg btn-dark" type="submit" id="go">{{ct_send}}</button><a class="link" id="wa" target="_blank" rel="noopener" href="https://wa.me/966592661980">{{ct_wa}}</a></div>
      <p class="ct-fail" id="fail" role="alert" hidden>{{ct_fail}}</p>
    </form>
    <div class="ct-done" id="done" tabindex="-1" hidden><img src="/assets/img/wow.webp" width="482" height="640" alt="{{alt_face}}"><h2>{{ct_done}}</h2><p>{{ct_done_p}}</p><a class="btn btn-dark" href="{{projects_path}}">{{all_projects}}</a></div>
    <aside class="ct-side">
      <img src="/assets/img/sit.webp" width="454" height="1000" alt="{{alt_sit}}">
      <h2>{{ct_direct}}</h2>
      <ul>
        <li><a href="https://wa.me/966592661980"><span>{{ct_wa_sa}}</span><b dir="ltr">+966 59 266 1980</b></a></li>
        <li><a href="https://wa.me/201501030214"><span>{{ct_wa_eg}}</span><b dir="ltr">+20 15 0103 0214</b></a></li>
        <li><a href="mailto:toptechcompany51@gmail.com"><span>{{ct_mail}}</span><b dir="ltr">toptechcompany51@gmail.com</b></a></li>
      </ul>
      <p>{{ct_hours}}</p>
    </aside>
  </div>
</section>
